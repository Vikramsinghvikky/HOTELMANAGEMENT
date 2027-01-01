import asyncio
import json
import math
import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from pathlib import Path
from fastapi import Depends, FastAPI, File, Header, HTTPException, Request, Response, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel
from slowapi import Limiter
from slowapi.errors import RateLimitExceeded
from slowapi.util import get_remote_address
from sqlalchemy import text
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from ml_engine import ml_engine
from models import AIComboSuggestion, AIModelRun, Bill, Combo, DiningTable, IdempotencyKey, MenuAuditLog, MenuItem, OrderBatch, RestaurantSettings, Review, SecurityEvent, StaffAuditLog, StaffUser
from seed import ensure_sqlite_columns, seed_database
from ai.metadata import backfill_menu_metadata
from ai.rag_waiter import run_menu_chat
from ai.thali_builder import build_group_thali
from ai.pairing_engine import get_cart_pairings
from ai.allergy_guard import check_dish_safety, parse_restrictions_text
from ai.eta_predictor import predict_batch_eta
from ai.menu_engineering import compute_menu_engineering, generate_combo_suggestions
from ai.demand_forecaster import forecast_demand
from ai.anomaly_scorer import score_order_anomaly
from ai.trainer import run_training_pipeline
from config import CORS_ORIGINS, DEV_BYPASS_GPS, ENABLE_API_DOCS, REDIS_URL
from logging_config import setup_logging
from geofence import check_geofence, check_geofence_detailed, get_active_hotel_location
from anti_vpn import check_ip_vpn_or_proxy, check_gps_telemetry_spoof
from auth import verify_password, create_access_token, require_role
from cache import cache_get, cache_set, cache_invalidate_prefix, get_redis
from circuit_breaker import redis_breaker, vpn_breaker, webhook_breaker
from idempotency import check_idempotency, save_idempotency, compute_request_hash
from backup import run_sqlite_backup, list_backups
from worker import get_queue_stats

setup_logging()
Base.metadata.create_all(bind=engine)

limiter = Limiter(
    key_func=get_remote_address,
    storage_uri=REDIS_URL if REDIS_URL else "memory://",
    default_limits=["120/minute"],
)

app = FastAPI(
    title="SmartDine OS Backend",
    version="1.0.0",
    docs_url="/docs" if ENABLE_API_DOCS else None,
    redoc_url="/redoc" if ENABLE_API_DOCS else None,
    openapi_url="/openapi.json" if ENABLE_API_DOCS else None,
)
app.state.limiter = limiter

UPLOADS_DIR = Path(__file__).resolve().parent / "uploads" / "dishes"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR.parent)), name="uploads")


@app.middleware("http")
async def request_id_middleware(request: Request, call_next):
    req_id = request.headers.get("X-Request-ID") or str(uuid.uuid4())[:8]
    response = await call_next(request)
    response.headers["X-Request-ID"] = req_id
    return response


@app.exception_handler(RateLimitExceeded)
async def rate_limit_handler(request: Request, exc: RateLimitExceeded):
    return JSONResponse(
        status_code=429,
        content={
            "error_code": "RATE_LIMITED",
            "detail": "Too many requests. Please wait a moment.",
            "retry_after": 60,
        },
        headers={"Retry-After": "60"},
    )


@app.middleware("http")
async def timeout_middleware(request: Request, call_next):
    if request.url.path.startswith("/ws") or request.url.path.startswith("/api/owner/backup"):
        return await call_next(request)
    try:
        return await asyncio.wait_for(call_next(request), timeout=15.0)
    except asyncio.TimeoutError:
        return JSONResponse(
            status_code=504,
            content={"error_code": "GATEWAY_TIMEOUT", "detail": "Request timed out after 15s"},
        )


app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin", "Idempotency-Key"],
)


@app.on_event("startup")
def on_startup():
    with engine.connect() as conn:
        cols = [r[1] for r in conn.exec_driver_sql("PRAGMA table_info(tables)").fetchall()]
        if "qr_id" not in cols:
            conn.exec_driver_sql("ALTER TABLE tables ADD COLUMN qr_id VARCHAR")
            conn.commit()
    ensure_sqlite_columns(engine)
    db = SessionLocal()
    try:
        seed_database(db)
        backfill_menu_metadata(db)
    finally:
        db.close()


# --- WebSocket Manager ---
class ConnectionManager:
    def __init__(self):
        self.channels: Dict[str, List[WebSocket]] = {}

    async def connect(self, channel: str, websocket: WebSocket):
        await websocket.accept()
        self.channels.setdefault(channel, []).append(websocket)

    def disconnect(self, channel: str, websocket: WebSocket):
        if channel in self.channels and websocket in self.channels[channel]:
            self.channels[channel].remove(websocket)

    async def broadcast(self, channel: str, message: dict):
        for ws in list(self.channels.get(channel, [])):
            try:
                await ws.send_json(message)
            except Exception:
                self.disconnect(channel, ws)

    async def broadcast_all_tables(self, message: dict):
        for ch in list(self.channels.keys()):
            if ch.startswith("table:"):
                await self.broadcast(ch, message)


manager = ConnectionManager()


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


# --- Pydantic Schemas ---
class VerifyTableRequest(BaseModel):
    lat: Optional[float] = None
    lng: Optional[float] = None
    accuracy: Optional[float] = None
    samples: Optional[List[dict]] = None
    client_timezone: Optional[str] = None
    pin: Optional[str] = None
    guest_name: Optional[str] = None
    qr_id: Optional[str] = None


class StaffLoginRequest(BaseModel):
    username: str
    password: str
    expected_role: str  # WAITER | KITCHEN | BILLING
    lat: Optional[float] = None
    lng: Optional[float] = None
    accuracy: Optional[float] = None
    samples: Optional[List[dict]] = None
    client_timezone: Optional[str] = None


class OwnerLoginRequest(BaseModel):
    username: str
    password: str


class BatchItemInput(BaseModel):
    item_id: int
    name: str
    qty: int
    member_name: str
    price: float
    station: str


class CreateOrderBatchRequest(BaseModel):
    table_no: int
    session_token: str
    items: List[BatchItemInput]
    gps_distance_meters: float = 10.0


class UpdateKitchenStatusRequest(BaseModel):
    status: str  # PREPARING | READY | SERVED


class MarkPaidRequest(BaseModel):
    payment_method: str  # UPI | CASH | CARD
    webhook_verified: bool = True


# --- WebSocket Endpoints ---
@app.websocket("/ws/table/{table_no}")
async def ws_table(websocket: WebSocket, table_no: int):
    channel = f"table:{table_no}"
    await manager.connect(channel, websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(channel, websocket)


@app.websocket("/ws/kitchen")
async def ws_kitchen(websocket: WebSocket):
    await manager.connect("kitchen", websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect("kitchen", websocket)


@app.websocket("/ws/waiter")
async def ws_waiter(websocket: WebSocket):
    await manager.connect("waiter", websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect("waiter", websocket)


@app.websocket("/ws/billing")
async def ws_billing(websocket: WebSocket):
    await manager.connect("billing", websocket)
    try:
        while True:
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect("billing", websocket)


# --- REST APIs ---
@app.get("/api/table/by-qr/{qr_id}")
def get_table_by_qr(qr_id: str, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.qr_id == qr_id).first()
    if not table:
        raise HTTPException(status_code=404, detail="Invalid or unknown QR code")
    return {"table_no": table.table_no, "qr_id": table.qr_id, "status": table.status}


@app.get("/api/table/{table_no}/session-check")
def check_table_session(table_no: int, token: str, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table or table.active_session_token != token:
        raise HTTPException(status_code=401, detail="Session expired or reset")
    return {"valid": True, "table_no": table_no, "status": table.status}


def _log_security_event(db: Session, table_no: Optional[int], endpoint: str, error_code: str, reason: str, masked_ip: str):
    db.add(
        SecurityEvent(
            table_no=table_no,
            endpoint=endpoint,
            error_code=error_code,
            reason=reason,
            masked_ip=masked_ip,
        )
    )
    db.commit()


@app.post("/api/table/{table_no}/verify")
def verify_table(table_no: int, payload: VerifyTableRequest, request: Request, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    if payload.qr_id and table.qr_id and payload.qr_id != table.qr_id:
        raise HTTPException(
            status_code=403,
            detail={
                "error_code": "QR_MISMATCH",
                "detail": "QR ID does not match this table",
                "allow_pin_fallback": True,
            },
        )

    # 1. Anti-VPN / Proxy & GPS Spoof Check (disables PIN fallback when flagged)
    vpn_res = check_ip_vpn_or_proxy(request, payload.client_timezone)
    if vpn_res.get("blocked"):
        _log_security_event(db, table_no, "/verify", vpn_res["error_code"], vpn_res["reason"], vpn_res["ip"])
        raise HTTPException(
            status_code=403,
            detail={
                "error_code": vpn_res["error_code"],
                "detail": "Please turn off your VPN, proxy, or fake location app and try again using mobile data or hotel WiFi.",
                "allow_pin_fallback": False,
            },
        )

    spoof_res = check_gps_telemetry_spoof(payload.lat, payload.lng, payload.accuracy, payload.samples)
    if spoof_res.get("blocked"):
        _log_security_event(db, table_no, "/verify", spoof_res["error_code"], spoof_res["reason"], vpn_res["ip"])
        raise HTTPException(
            status_code=403,
            detail={
                "error_code": spoof_res["error_code"],
                "detail": "Please turn off your VPN, proxy, or fake location app and try again using mobile data or hotel WiFi.",
                "allow_pin_fallback": False,
            },
        )

    pin_valid = payload.pin is not None and payload.pin.strip() == table.daily_pin
    gps_valid = False
    dist = None
    effective_dist = None
    weak_signal = False
    geo_msg = None

    if payload.lat is not None and payload.lng is not None:
        hotel_loc = get_active_hotel_location(db)
        geo = check_geofence_detailed(payload.lat, payload.lng, payload.accuracy, hotel_loc=hotel_loc)
        gps_valid = geo["is_inside"]
        dist = geo["raw_distance_meters"]
        effective_dist = geo["effective_distance_meters"]
        weak_signal = geo["weak_signal"]
        geo_msg = geo["message"]
        outcome = "PASS" if gps_valid else ("FAIL (WEAK_GPS)" if weak_signal else "FAIL (OUTSIDE)")
        print(
            f"[GEO CHECK] table={table_no} got=({payload.lat:.6f}, {payload.lng:.6f}) "
            f"acc=±{payload.accuracy}m target=({hotel_loc['lat']}, {hotel_loc['lng']}) "
            f"raw_dist={dist}m eff_dist={effective_dist}m radius={hotel_loc['radius_meters']}m "
            f"max_acc={hotel_loc['max_accuracy_meters']}m -> {outcome}"
        )

    if not (gps_valid or pin_valid or DEV_BYPASS_GPS):
        err_code = "WEAK_GPS" if weak_signal else "OUTSIDE"
        raise HTTPException(
            status_code=403,
            detail={
                "error_code": err_code,
                "detail": geo_msg or "Outside restaurant location",
                "distance_meters": dist,
                "raw_distance_meters": dist,
                "effective_distance_meters": effective_dist,
                "accuracy_meters": payload.accuracy,
                "max_accuracy_meters": hotel_loc["max_accuracy_meters"] if payload.lat is not None else None,
                "radius_meters": hotel_loc["radius_meters"] if payload.lat is not None else None,
                "requires_pin": True,
                "allow_pin_fallback": True,
            },
        )

    table.status = "OCCUPIED"
    db.commit()
    db.refresh(table)
    return {
        "verified": True,
        "table_no": table.table_no,
        "active_session_token": table.active_session_token,
        "distance_meters": dist,
        "raw_distance_meters": dist,
        "effective_distance_meters": effective_dist,
        "accuracy_meters": payload.accuracy,
        "verified_by": "GPS" if (gps_valid or DEV_BYPASS_GPS) else "PIN",
    }


@app.post("/api/staff/login")
def staff_login(payload: StaffLoginRequest, request: Request, db: Session = Depends(get_db)):
    if payload.expected_role == "OWNER":
        raise HTTPException(
            status_code=400,
            detail="Owner must log in via /api/owner/login",
        )
    if payload.expected_role not in ("WAITER", "KITCHEN", "BILLING"):
        raise HTTPException(status_code=400, detail="Invalid staff role")

    vpn_res = check_ip_vpn_or_proxy(request, payload.client_timezone)
    if vpn_res.get("blocked"):
        _log_security_event(db, None, "/staff/login", vpn_res["error_code"], vpn_res["reason"], vpn_res["ip"])
        raise HTTPException(
            status_code=403,
            detail="VPN, proxy, or spoofed location detected. Disable it to log in.",
        )

    spoof_res = check_gps_telemetry_spoof(payload.lat, payload.lng, payload.accuracy, payload.samples)
    if spoof_res.get("blocked"):
        _log_security_event(db, None, "/staff/login", spoof_res["error_code"], spoof_res["reason"], vpn_res["ip"])
        raise HTTPException(
            status_code=403,
            detail="Suspicious GPS telemetry detected. Disable mock location apps.",
        )

    dist = None
    if not DEV_BYPASS_GPS:
        if payload.lat is None or payload.lng is None:
            raise HTTPException(
                status_code=403,
                detail={"error_code": "LOCATION_REQUIRED", "detail": "Live restaurant GPS location is required to log in."},
            )
        is_inside, dist = check_geofence(payload.lat, payload.lng)
        if not is_inside:
            raise HTTPException(
                status_code=403,
                detail=f"Access Denied — Staff must be inside the restaurant to log in ({dist}m away).",
            )

    user = db.query(StaffUser).filter(StaffUser.username == payload.username).first()
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid username or password")

    if user.role != payload.expected_role:
        raise HTTPException(
            status_code=403,
            detail=f"Role mismatch: account is '{user.role}', expected '{payload.expected_role}'",
        )

    token = create_access_token({"sub": user.username, "role": user.role, "name": user.full_name, "uid": user.id})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": user.role,
        "full_name": user.full_name,
        "username": user.username,
        "user_id": user.id,
        "is_on_shift": user.is_on_shift,
        "distance_meters": dist,
    }


@app.post("/api/owner/login")
def owner_login(payload: OwnerLoginRequest, db: Session = Depends(get_db)):
    user = db.query(StaffUser).filter(StaffUser.username == payload.username).first()
    if not user or not user.is_active or not verify_password(payload.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Invalid owner credentials")
    if user.role != "OWNER":
        raise HTTPException(status_code=403, detail="Access denied: OWNER role required")

    token = create_access_token({"sub": user.username, "role": "OWNER", "name": user.full_name})
    return {
        "access_token": token,
        "token_type": "bearer",
        "role": "OWNER",
        "full_name": user.full_name,
        "username": user.username,
    }


@app.get("/api/tables")
def get_tables(db: Session = Depends(get_db)):
    tables = db.query(DiningTable).order_by(DiningTable.table_no).all()
    return [
        {
            "table_no": t.table_no,
            "qr_id": t.qr_id,
            "daily_pin": t.daily_pin,
            "status": t.status,
            "active_session_token": t.active_session_token,
            "assigned_waiter_id": t.assigned_waiter_id,
            "assigned_waiter_name": t.assigned_waiter_name,
        }
        for t in tables
    ]


@app.get("/api/orders/active")
def get_active_orders(db: Session = Depends(get_db)):
    batches = (
        db.query(OrderBatch)
        .filter(OrderBatch.status.in_(["GRACE", "PREPARING", "READY"]))
        .order_by(OrderBatch.id.desc())
        .all()
    )
    return [
        {
            "batch_id": b.id,
            "table_no": b.table_no,
            "items": json.loads(b.items_json),
            "status": b.status,
            "grace_ends_at": b.grace_ends_at,
            "is_flagged_prank": b.is_flagged_prank,
            "predicted_wait_mins": b.predicted_wait_mins,
            "created_at": b.created_at,
        }
        for b in batches
    ]


@app.get("/api/menu")
def get_menu(db: Session = Depends(get_db)):
    items = db.query(MenuItem).all()
    return [
        {
            "id": i.id,
            "name": i.name,
            "diet_type": i.diet_type,
            "category": i.category,
            "station": i.station,
            "price": i.price,
            "in_stock": i.in_stock,
            "base_prep_mins": i.base_prep_mins,
        }
        for i in items
    ]


@app.patch("/api/menu/{item_id}/stock")
async def toggle_menu_stock(item_id: int, db: Session = Depends(get_db)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    item.in_stock = not item.in_stock
    db.commit()
    db.refresh(item)

    await manager.broadcast_all_tables(
        {"event": "STOCK_UPDATED", "item_id": item.id, "in_stock": item.in_stock}
    )
    return {"id": item.id, "name": item.name, "in_stock": item.in_stock}


@app.post("/api/orders/batch")
async def create_order_batch(payload: CreateOrderBatchRequest, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == payload.table_no).first()
    if not table or table.active_session_token != payload.session_token:
        raise HTTPException(status_code=401, detail="Invalid or expired table session_token")

    if not payload.items:
        raise HTTPException(status_code=400, detail="Order batch cannot be empty")

    now = datetime.now(timezone.utc)
    grace_ends_at = (now + timedelta(seconds=60)).isoformat()

    total_qty = sum(i.qty for i in payload.items)
    unique_items = len(payload.items)

    last_batch = (
        db.query(OrderBatch)
        .filter(OrderBatch.session_token == payload.session_token)
        .order_by(OrderBatch.id.desc())
        .first()
    )
    seconds_since_last = 600.0
    if last_batch:
        last_dt = datetime.fromisoformat(last_batch.created_at)
        seconds_since_last = max(1.0, (now - last_dt).total_seconds())

    risk_score, is_flagged_prank = ml_engine.score_order(
        total_qty=total_qty,
        unique_items=unique_items,
        seconds_since_last_batch=seconds_since_last,
        gps_distance_meters=payload.gps_distance_meters,
    )

    active_orders = (
        db.query(OrderBatch)
        .filter(OrderBatch.status.in_(["GRACE", "PREPARING"]))
        .count()
    )
    sum_prep = sum(10 * i.qty for i in payload.items)
    predicted_wait = ml_engine.predict_wait_time(active_orders, sum_prep, now.hour)

    # Resolve or auto-assign an active on-shift waiter
    assigned_waiter = None
    if table.assigned_waiter_id:
        candidate = db.query(StaffUser).filter(StaffUser.id == table.assigned_waiter_id).first()
        if candidate and candidate.is_active and candidate.is_on_shift:
            assigned_waiter = candidate

    if not assigned_waiter:
        on_shift_waiters = (
            db.query(StaffUser)
            .filter(StaffUser.role == "WAITER", StaffUser.is_active == True, StaffUser.is_on_shift == True)
            .order_by(StaffUser.id)
            .all()
        )
        if on_shift_waiters:
            # Least-loaded active tables
            def _load(w_id):
                return db.query(DiningTable).filter(
                    DiningTable.assigned_waiter_id == w_id,
                    DiningTable.status.in_(["OCCUPIED", "BILL_REQUESTED"]),
                ).count()
            assigned_waiter = min(on_shift_waiters, key=lambda w: (_load(w.id), w.id))
            table.assigned_waiter_id = assigned_waiter.id
            table.assigned_waiter_name = assigned_waiter.full_name

    batch = OrderBatch(
        session_token=payload.session_token,
        table_no=payload.table_no,
        items_json=json.dumps([i.model_dump() for i in payload.items]),
        status="PENDING_WAITER_APPROVAL",
        approval_status="PENDING_WAITER_APPROVAL",
        assigned_waiter_id=assigned_waiter.id if assigned_waiter else None,
        assigned_waiter_name=assigned_waiter.full_name if assigned_waiter else "Floor Captain",
        grace_ends_at=grace_ends_at,
        risk_score=risk_score,
        is_flagged_prank=is_flagged_prank,
        predicted_wait_mins=predicted_wait,
        created_at=now.isoformat(),
    )
    db.add(batch)
    db.commit()
    db.refresh(batch)

    kot_event = {
        "event": "WAITER_APPROVAL_REQUIRED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "items": [i.model_dump() for i in payload.items],
        "status": batch.status,
        "approval_status": batch.approval_status,
        "assigned_waiter_id": batch.assigned_waiter_id,
        "assigned_waiter_name": batch.assigned_waiter_name,
        "grace_ends_at": batch.grace_ends_at,
        "predicted_wait_mins": batch.predicted_wait_mins,
        "is_flagged_prank": batch.is_flagged_prank,
    }
    # Only notify Waiter and Table — NEVER send unapproved orders to Kitchen!
    await manager.broadcast("waiter", kot_event)
    await manager.broadcast(f"table:{batch.table_no}", {
        "event": "BATCH_STATUS_UPDATED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "status": "PENDING_WAITER_APPROVAL",
        "approval_status": "PENDING_WAITER_APPROVAL",
        "assigned_waiter_name": batch.assigned_waiter_name,
    })

    return kot_event


@app.post("/api/orders/batch/{batch_id}/cancel")
async def cancel_order_batch(batch_id: int, db: Session = Depends(get_db)):
    batch = db.query(OrderBatch).filter(OrderBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Order batch not found")

    now = datetime.now(timezone.utc)
    grace_end = datetime.fromisoformat(batch.grace_ends_at)

    if batch.status == "PREPARING" or batch.status in ("READY", "SERVED", "CANCELLED", "REJECTED"):
        raise HTTPException(status_code=403, detail="Cannot cancel: kitchen already started or order closed")

    if batch.status != "PENDING_WAITER_APPROVAL" and now >= grace_end:
        raise HTTPException(status_code=403, detail="Grace window expired or kitchen already started")

    batch.status = "CANCELLED"
    db.commit()

    cancel_event = {"event": "BATCH_CANCELLED", "batch_id": batch.id, "table_no": batch.table_no}
    await manager.broadcast("kitchen", cancel_event)
    await manager.broadcast("waiter", cancel_event)
    return cancel_event


class ApproveBatchRequest(BaseModel):
    reassign_to_me: bool = False


class RejectBatchRequest(BaseModel):
    reason: str = "Unverified table"


class AssignWaiterRequest(BaseModel):
    waiter_id: int


class ShiftStatusRequest(BaseModel):
    is_on_shift: bool


@app.get("/api/waiter/pending-approvals")
def get_waiter_pending_approvals(
    scope: str = "all",
    user_payload: dict = Depends(require_role("WAITER", "OWNER")),
    db: Session = Depends(get_db),
):
    caller = db.query(StaffUser).filter(StaffUser.username == user_payload.get("sub")).first()
    caller_id = caller.id if caller else None

    rows = (
        db.query(OrderBatch)
        .filter(
            (OrderBatch.approval_status == "PENDING_WAITER_APPROVAL")
            | (
                (OrderBatch.approval_status.is_(None))
                & (OrderBatch.status.notin_(["READY", "SERVED", "CANCELLED", "REJECTED"]))
            )
        )
        .order_by(OrderBatch.id.asc())
        .all()
    )

    result = []
    for b in rows:
        raw_items = json.loads(b.items_json or "[]")
        items = []
        batch_total = 0.0
        guest_names = set()
        for it in raw_items:
            qty = int(it.get("qty", 1))
            unit_price = float(it.get("price", 0))
            line_total = round(unit_price * qty, 2)
            batch_total += line_total
            if it.get("member_name"):
                guest_names.add(it["member_name"])
            items.append(
                {
                    "item_id": it.get("item_id"),
                    "name": it.get("name"),
                    "qty": qty,
                    "unit_price": unit_price,
                    "line_total": line_total,
                    "member_name": it.get("member_name", "Guest"),
                    "station": it.get("station", "MAIN_KITCHEN"),
                }
            )
        is_mine = bool(caller_id and b.assigned_waiter_id == caller_id)
        if scope == "mine" and not is_mine:
            continue
        result.append(
            {
                "batch_id": b.id,
                "table_no": b.table_no,
                "guest_name": ", ".join(sorted(guest_names)) or "Guest",
                "items": items,
                "batch_total": round(batch_total, 2),
                "assigned_waiter_id": b.assigned_waiter_id,
                "assigned_waiter_name": b.assigned_waiter_name or "Unassigned",
                "is_assigned_to_me": is_mine,
                "is_flagged_prank": b.is_flagged_prank,
                "created_at": b.created_at,
                "approval_status": b.approval_status or "PENDING_WAITER_APPROVAL",
                "status": b.status,
            }
        )
    return result


@app.post("/api/waiter/batch/{batch_id}/approve")
async def approve_waiter_batch(
    batch_id: int,
    payload: Optional[ApproveBatchRequest] = None,
    user_payload: dict = Depends(require_role("WAITER", "OWNER")),
    db: Session = Depends(get_db),
):
    batch = db.query(OrderBatch).filter(OrderBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Order batch not found")

    caller = db.query(StaffUser).filter(StaffUser.username == user_payload.get("sub")).first()
    reassign = bool(payload and payload.reassign_to_me)
    if caller and caller.role == "WAITER" and batch.assigned_waiter_id and batch.assigned_waiter_id != caller.id:
        assigned_user = db.query(StaffUser).filter(StaffUser.id == batch.assigned_waiter_id).first()
        assigned_on_shift = bool(assigned_user and assigned_user.is_active and assigned_user.is_on_shift)
        if assigned_on_shift and not reassign:
            raise HTTPException(
                status_code=403,
                detail=f"Assigned to {batch.assigned_waiter_name or 'another waiter'}. Use Take Over & Approve if covering.",
            )
        batch.assigned_waiter_id = caller.id
        batch.assigned_waiter_name = caller.full_name

    batch.approval_status = "APPROVED"
    batch.status = "NEW"
    batch.approved_by_waiter_id = caller.id if caller else None
    batch.approved_at = datetime.now(timezone.utc).isoformat()
    if caller and not batch.assigned_waiter_name:
        batch.assigned_waiter_name = caller.full_name
    db.commit()
    db.refresh(batch)

    approver_name = caller.full_name if caller else (batch.assigned_waiter_name or "Waiter")
    print(f"[ORDER FLOW] batch={batch.id} table={batch.table_no} approval=APPROVED status=NEW actor={user_payload.get('sub')}")

    items = json.loads(batch.items_json)
    kitchen_event = {
        "event": "NEW_APPROVED_KOT",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "items": items,
        "status": "NEW",
        "approval_status": "APPROVED",
        "assigned_waiter_name": batch.assigned_waiter_name,
        "approved_by_waiter_name": approver_name,
        "predicted_wait_mins": batch.predicted_wait_mins,
        "is_flagged_prank": batch.is_flagged_prank,
        "created_at": batch.created_at,
    }
    await manager.broadcast("kitchen", kitchen_event)
    await manager.broadcast("waiter", {
        "type": "BATCH_STATUS_UPDATED",
        "event": "BATCH_STATUS_UPDATED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "status": "NEW",
        "approval_status": "APPROVED",
        "approved_by_waiter_name": approver_name,
    })
    await manager.broadcast(f"table:{int(batch.table_no)}", {
        "type": "BATCH_STATUS_UPDATED",
        "event": "BATCH_STATUS_UPDATED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "status": "NEW",
        "approval_status": "APPROVED",
        "assigned_waiter_name": batch.assigned_waiter_name,
        "approved_by_waiter_name": approver_name,
    })
    return kitchen_event


@app.post("/api/waiter/batch/{batch_id}/reject")
async def reject_waiter_batch(
    batch_id: int,
    payload: RejectBatchRequest,
    user_payload: dict = Depends(require_role("WAITER", "OWNER")),
    db: Session = Depends(get_db),
):
    batch = db.query(OrderBatch).filter(OrderBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Order batch not found")

    batch.approval_status = "REJECTED"
    batch.status = "REJECTED"
    batch.rejection_reason = payload.reason
    db.commit()

    reject_event = {
        "event": "BATCH_STATUS_UPDATED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "status": "REJECTED",
        "approval_status": "REJECTED",
        "rejection_reason": payload.reason,
    }
    await manager.broadcast(f"table:{batch.table_no}", reject_event)
    await manager.broadcast("waiter", reject_event)
    return reject_event


@app.patch("/api/waiter/shift-status")
def toggle_waiter_shift(
    payload: ShiftStatusRequest,
    user_payload: dict = Depends(require_role("WAITER")),
    db: Session = Depends(get_db),
):
    user = db.query(StaffUser).filter(StaffUser.username == user_payload.get("sub")).first()
    if not user:
        raise HTTPException(status_code=404, detail="Waiter not found")
    user.is_on_shift = payload.is_on_shift
    db.commit()
    return {"username": user.username, "is_on_shift": user.is_on_shift}


@app.patch("/api/admin/table/{table_no}/assign-waiter")
async def assign_table_waiter(
    table_no: int,
    payload: AssignWaiterRequest,
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")
    waiter = db.query(StaffUser).filter(StaffUser.id == payload.waiter_id, StaffUser.role == "WAITER").first()
    if not waiter:
        raise HTTPException(status_code=404, detail="Waiter not found")

    table.assigned_waiter_id = waiter.id
    table.assigned_waiter_name = waiter.full_name
    db.commit()

    await manager.broadcast("waiter", {
        "event": "TABLE_WAITER_ASSIGNED",
        "table_no": table_no,
        "assigned_waiter_id": waiter.id,
        "assigned_waiter_name": waiter.full_name,
    })
    return {"table_no": table_no, "assigned_waiter_id": waiter.id, "assigned_waiter_name": waiter.full_name}


class UpdateHotelLocationRequest(BaseModel):
    lat: float
    lng: float
    radius_meters: float = 75.0
    max_accuracy_meters: float = 150.0
    accuracy_meters: Optional[float] = None
    allow_coarse_override: bool = False


@app.get("/api/hotel/location")
def get_public_hotel_location(db: Session = Depends(get_db)):
    return get_active_hotel_location(db)


@app.get("/api/owner/location")
def get_owner_hotel_location(_owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    row = db.query(RestaurantSettings).filter(RestaurantSettings.id == 1).first()
    loc = get_active_hotel_location(db)
    return {
        **loc,
        "updated_at": row.updated_at if row else None,
        "updated_by": row.updated_by if row else None,
    }


@app.put("/api/owner/location")
def update_owner_hotel_location(
    payload: UpdateHotelLocationRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    if not (-90 <= payload.lat <= 90) or not (-180 <= payload.lng <= 180):
        raise HTTPException(status_code=400, detail="Invalid latitude or longitude range")
    if not (25 <= payload.radius_meters <= 500):
        raise HTTPException(status_code=400, detail="Radius must be between 25m and 500m")
    if not (50 <= payload.max_accuracy_meters <= 250):
        raise HTTPException(status_code=400, detail="Max GPS accuracy must be between 50m and 250m")
    if payload.accuracy_meters is not None and payload.accuracy_meters > 200 and not payload.allow_coarse_override:
        raise HTTPException(
            status_code=400,
            detail=f"Low accuracy (±{int(payload.accuracy_meters)}m — likely Wi-Fi/IP fallback). Use a phone with GPS ON, or paste exact coordinates from Google Maps.",
        )

    now_iso = datetime.now(timezone.utc).isoformat()
    row = db.query(RestaurantSettings).filter(RestaurantSettings.id == 1).first()
    if not row:
        row = RestaurantSettings(
            id=1,
            lat=payload.lat,
            lng=payload.lng,
            radius_meters=payload.radius_meters,
            max_accuracy_meters=payload.max_accuracy_meters,
            updated_at=now_iso,
            updated_by=owner.get("sub", "owner"),
        )
        db.add(row)
    else:
        row.lat = payload.lat
        row.lng = payload.lng
        row.radius_meters = payload.radius_meters
        row.max_accuracy_meters = payload.max_accuracy_meters
        row.updated_at = now_iso
        row.updated_by = owner.get("sub", "owner")
    db.commit()
    db.refresh(row)
    return {
        "lat": row.lat,
        "lng": row.lng,
        "radius_meters": row.radius_meters,
        "max_accuracy_meters": row.max_accuracy_meters,
        "updated_at": row.updated_at,
        "updated_by": row.updated_by,
    }


@app.get("/api/owner/security-events")
def get_security_events(_owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    events = db.query(SecurityEvent).order_by(SecurityEvent.id.desc()).limit(30).all()
    return [
        {
            "id": e.id,
            "table_no": e.table_no,
            "endpoint": e.endpoint,
            "error_code": e.error_code,
            "reason": e.reason,
            "masked_ip": e.masked_ip,
            "created_at": e.created_at,
        }
        for e in events
    ]


@app.get("/api/kitchen/batches")
def get_kitchen_batches(db: Session = Depends(get_db)):
    approved = (
        db.query(OrderBatch)
        .filter(
            OrderBatch.approval_status == "APPROVED",
            OrderBatch.status.notin_(["CANCELLED", "REJECTED"]),
        )
        .order_by(OrderBatch.id.desc())
        .all()
    )
    pending_count = (
        db.query(OrderBatch)
        .filter(OrderBatch.approval_status == "PENDING_WAITER_APPROVAL")
        .count()
    )
    return {
        "pending_waiter_approval_count": pending_count,
        "batches": [
            {
                "batch_id": b.id,
                "table_no": b.table_no,
                "items": json.loads(b.items_json),
                "status": b.status,
                "approval_status": b.approval_status,
                "assigned_waiter_name": b.assigned_waiter_name,
                "predicted_wait_mins": b.predicted_wait_mins,
                "is_flagged_prank": b.is_flagged_prank,
                "created_at": b.created_at,
            }
            for b in approved
        ],
    }


@app.patch("/api/kitchen/batch/{batch_id}/status")
async def update_kitchen_batch_status(
    batch_id: int, payload: UpdateKitchenStatusRequest, db: Session = Depends(get_db)
):
    batch = db.query(OrderBatch).filter(OrderBatch.id == batch_id).first()
    if not batch:
        raise HTTPException(status_code=404, detail="Order batch not found")

    if batch.approval_status != "APPROVED":
        raise HTTPException(
            status_code=403,
            detail="Order cannot be prepared until the assigned waiter approves it.",
        )

    raw_status = (payload.status or "").strip().upper()
    alias_map = {
        "COOKING": "PREPARING",
        "READY_TO_SERVE": "READY",
        "DONE": "SERVED",
        "COMPLETED": "SERVED",
        "DELIVERED": "SERVED",
    }
    normalized_status = alias_map.get(raw_status, raw_status)
    if normalized_status not in {"PREPARING", "READY", "SERVED"}:
        raise HTTPException(status_code=400, detail="Invalid kitchen status")

    old_status = batch.status
    batch.status = normalized_status
    db.commit()
    db.refresh(batch)

    table_channel = f"table:{int(batch.table_no)}"
    ws_count = len(manager.channels.get(table_channel, []))
    print(f"[ORDER FLOW] batch={batch.id} table={batch.table_no} approval={batch.approval_status} status={batch.status} actor=KITCHEN")
    print(f"[KITCHEN STATUS] batch={batch.id} table={batch.table_no} {old_status} -> {batch.status} (ws_clients={ws_count})")

    status_event = {
        "type": "BATCH_STATUS_UPDATED",
        "event": "BATCH_STATUS_UPDATED",
        "batch_id": batch.id,
        "table_no": batch.table_no,
        "status": batch.status,
        "approval_status": batch.approval_status,
        "assigned_waiter_name": batch.assigned_waiter_name,
        "updated_at": datetime.now(timezone.utc).isoformat(),
    }
    await manager.broadcast(table_channel, status_event)
    await manager.broadcast("kitchen", status_event)
    await manager.broadcast("waiter", status_event)
    return status_event


@app.post("/api/table/{table_no}/request-bill")
async def request_bill(table_no: int, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    table.status = "BILL_REQUESTED"
    db.commit()

    alert = {"event": "BILL_REQUESTED", "table_no": table_no, "session_token": table.active_session_token}
    await manager.broadcast("waiter", alert)
    await manager.broadcast("billing", alert)
    return {"message": "Waiter notified! Your final bill is being prepared at the desk."}


@app.post("/api/billing/{table_no}/generate")
def generate_bill(table_no: int, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    batches = (
        db.query(OrderBatch)
        .filter(
            OrderBatch.table_no == table_no,
            OrderBatch.session_token == table.active_session_token,
            OrderBatch.status != "CANCELLED",
        )
        .all()
    )

    subtotal = 0.0
    member_splits: Dict[str, float] = {}
    for b in batches:
        for item in json.loads(b.items_json):
            line_total = float(item["price"]) * int(item["qty"])
            subtotal += line_total
            m = item["member_name"]
            member_splits[m] = round(member_splits.get(m, 0.0) + line_total, 2)

    gst = round(subtotal * 0.05, 2)
    grand_total = round(subtotal + gst, 2)

    bill = Bill(
        session_token=table.active_session_token,
        table_no=table_no,
        subtotal=round(subtotal, 2),
        gst_5_percent=gst,
        grand_total=grand_total,
    )
    db.add(bill)
    db.commit()
    db.refresh(bill)

    return {
        "bill_id": bill.id,
        "table_no": table_no,
        "subtotal": bill.subtotal,
        "gst_5_percent": bill.gst_5_percent,
        "grand_total": bill.grand_total,
        "member_splits": member_splits,
    }


@app.post("/api/billing/{table_no}/mark-paid")
def mark_bill_paid(table_no: int, payload: MarkPaidRequest, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    bill = (
        db.query(Bill)
        .filter(Bill.table_no == table_no, Bill.session_token == table.active_session_token)
        .order_by(Bill.id.desc())
        .first()
    )
    if not bill:
        raise HTTPException(status_code=404, detail="No generated bill found for this session")

    bill.payment_method = payload.payment_method
    bill.webhook_verified = payload.webhook_verified
    bill.paid_at = datetime.now(timezone.utc).isoformat()
    table.status = "PAID"
    db.commit()
    return {"status": "PAID", "bill_id": bill.id, "payment_method": bill.payment_method}


@app.post("/api/admin/table/{table_no}/reset")
async def reset_table_session(table_no: int, db: Session = Depends(get_db)):
    table = db.query(DiningTable).filter(DiningTable.table_no == table_no).first()
    if not table:
        raise HTTPException(status_code=404, detail="Table not found")

    table.active_session_token = str(uuid.uuid4())
    table.status = "AVAILABLE"
    db.commit()

    await manager.broadcast(
        f"table:{table_no}",
        {"event": "SESSION_RESET", "table_no": table_no, "new_session_token": table.active_session_token},
    )
    return {"table_no": table_no, "status": table.status, "active_session_token": table.active_session_token}


class ReviewRequest(BaseModel):
    table_no: int
    rating: int
    tags: List[str] = []


@app.post("/api/table/{table_no}/call-waiter")
async def call_waiter(table_no: int):
    alert = {
        "event": "CALL_WAITER",
        "table_no": table_no,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
    await manager.broadcast("waiter", alert)
    return {"status": "notified", "table_no": table_no}


@app.post("/api/reviews")
def create_review(payload: ReviewRequest, db: Session = Depends(get_db)):
    rev = Review(
        table_no=payload.table_no,
        rating=max(1, min(5, payload.rating)),
        tags_json=json.dumps(payload.tags),
    )
    db.add(rev)
    db.commit()
    db.refresh(rev)
    return {"id": rev.id, "table_no": rev.table_no, "rating": rev.rating}


@app.get("/api/owner/analytics")
def get_owner_analytics(
    _user=Depends(require_role(["OWNER"])),
    db: Session = Depends(get_db),
):
    orders_today = db.query(OrderBatch).filter(OrderBatch.status != "CANCELLED").count()
    tables_busy = db.query(DiningTable).filter(DiningTable.status != "AVAILABLE").count()
    total_menu_items = db.query(MenuItem).count()
    paid_bills = db.query(Bill).all()
    daily_sales_total = round(sum(b.grand_total for b in paid_bills), 2)

    return {
        "orders_today": orders_today,
        "tables_busy": tables_busy,
        "staff_on_shift": 6,
        "total_menu_items": total_menu_items,
        "daily_sales_total": daily_sales_total,
        "seven_day_revenue": [
            {"day": "Mon", "total": 14200},
            {"day": "Tue", "total": 16800},
            {"day": "Wed", "total": 15400},
            {"day": "Thu", "total": 19100},
            {"day": "Fri", "total": 24500},
            {"day": "Sat", "total": 31200},
            {"day": "Today", "total": max(daily_sales_total, 18450)},
        ],
    }


@app.get("/api/owner/reviews")
def get_owner_reviews(
    _user=Depends(require_role(["OWNER"])),
    db: Session = Depends(get_db),
):
    reviews = db.query(Review).order_by(Review.id.desc()).all()
    return [
        {
            "id": r.id,
            "table_no": r.table_no,
            "rating": r.rating,
            "tags": json.loads(r.tags_json),
            "created_at": r.created_at,
        }
        for r in reviews
    ]


@app.get("/api/owner/staff")
def get_owner_staff(
    _user=Depends(require_role(["OWNER"])),
    db: Session = Depends(get_db),
):
    users = db.query(StaffUser).all()
    return [
        {
            "id": u.id,
            "username": u.username,
            "role": u.role,
            "full_name": u.full_name,
            "is_active": u.is_active,
        }
        for u in users
    ]


@app.get("/health/live")
def health_live():
    return {"status": "ok", "service": "smartdine-os"}


@app.get("/health/ready")
async def health_ready(db: Session = Depends(get_db)):
    db_ok = False
    try:
        db.execute(text("SELECT 1"))
        db_ok = True
    except Exception:
        db_ok = False

    redis_status = "disabled"
    client = await get_redis()
    if client is not None:
        try:
            await client.ping()
            redis_status = "connected"
        except Exception:
            redis_status = "degraded"

    payload = {
        "status": "ready" if db_ok else "unhealthy",
        "database": "ok" if db_ok else "error",
        "redis": redis_status,
        "queue": get_queue_stats(),
        "circuit_breakers": {
            "redis": redis_breaker.state_dict(),
            "vpn_lookup": vpn_breaker.state_dict(),
            "webhook": webhook_breaker.state_dict(),
        },
    }
    if not db_ok:
        return JSONResponse(status_code=503, content=payload)
    return payload


@app.get("/api/owner/backups")
def get_owner_backups(_owner: dict = Depends(require_role("OWNER"))):
    return {"backups": list_backups()}


@app.post("/api/owner/backup/run")
def trigger_owner_backup(_owner: dict = Depends(require_role("OWNER"))):
    return run_sqlite_backup()


@app.get("/api/owner/system-health")
async def get_owner_system_health(
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    ready = await health_ready(db)
    if isinstance(ready, JSONResponse):
        return ready
    return {**ready, "backups": list_backups()[:5]}


# --- AI / ML Endpoints ---
class AIMenuChatRequest(BaseModel):
    message: str
    language: str = "en"
    diet_mode: str = "ALL"
    budget: Optional[float] = None
    people: int = 2
    restrictions: List[str] = []
    exclude_ids: List[int] = []


class AIThaliBuilderRequest(BaseModel):
    headcount: int = 2
    diet_mode: str = "ALL"
    spice_level: str = "MEDIUM"
    target_budget: float = 800.0
    restrictions: List[str] = []
    include_drinks: bool = True
    include_dessert: bool = True
    budget_mode: str = "BEST_VALUE"


class AIAllergyCheckRequest(BaseModel):
    restrictions: List[str] = []
    free_text: str = ""
    item_ids: List[int] = []


@app.post("/api/ai/menu-chat")
@limiter.limit("12/minute")
async def ai_menu_chat(request: Request, payload: AIMenuChatRequest, db: Session = Depends(get_db)):
    return await run_menu_chat(
        db=db,
        message=payload.message,
        language=payload.language,
        diet_mode=payload.diet_mode,
        budget=payload.budget,
        people=payload.people,
        restrictions=payload.restrictions,
        exclude_ids=payload.exclude_ids,
    )


@app.post("/api/ai/thali-builder")
@limiter.limit("15/minute")
def ai_thali_builder(request: Request, payload: AIThaliBuilderRequest, db: Session = Depends(get_db)):
    return build_group_thali(
        db=db,
        headcount=max(1, min(20, payload.headcount)),
        diet_mode=payload.diet_mode,
        spice_level=payload.spice_level,
        target_budget=max(150.0, min(50000.0, payload.target_budget)),
        restrictions=payload.restrictions,
        include_drinks=payload.include_drinks,
        include_dessert=payload.include_dessert,
        budget_mode=payload.budget_mode,
    )


@app.get("/api/ai/pairings")
def ai_pairings(
    items: str = "",
    diet_mode: str = "ALL",
    restrictions: str = "",
    db: Session = Depends(get_db),
):
    cart_ids = [int(x) for x in items.split(",") if x.strip().isdigit()]
    rest_list = [r.strip() for r in restrictions.split(",") if r.strip()]
    return {"pairings": get_cart_pairings(db, cart_ids, diet_mode, rest_list)}


@app.post("/api/ai/allergy-check")
def ai_allergy_check(payload: AIAllergyCheckRequest, db: Session = Depends(get_db)):
    combined = list(dict.fromkeys(payload.restrictions + parse_restrictions_text(payload.free_text)))
    query = db.query(MenuItem)
    if payload.item_ids:
        query = query.filter(MenuItem.id.in_(payload.item_ids))
    items = query.all()
    results = {}
    for item in items:
        results[item.id] = check_dish_safety(item, combined)
    return {"restrictions": combined, "results": results}


@app.get("/api/ai/eta/table/{table_no}")
def ai_table_eta(table_no: int, db: Session = Depends(get_db)):
    latest = (
        db.query(OrderBatch)
        .filter(OrderBatch.table_no == table_no, OrderBatch.status.notin_(["CANCELLED", "REJECTED"]))
        .order_by(OrderBatch.id.desc())
        .first()
    )
    if not latest or latest.approval_status != "APPROVED":
        return {"eta_status": "AWAITING_WAITER", "estimated_ready_at": None}
    items = json.loads(latest.items_json or "[]")
    eta = predict_batch_eta(db, items)
    return {"eta_status": latest.status, **eta}


@app.get("/api/owner/ai/menu-engineering")
def owner_menu_engineering(
    window_days: int = 30,
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    eng = compute_menu_engineering(db, window_days)
    combos = db.query(AIComboSuggestion).order_by(AIComboSuggestion.id.desc()).limit(10).all()
    return {
        **eng,
        "combos": [
            {
                "id": c.id,
                "title": c.title,
                "description": c.description,
                "target_days": c.target_days,
                "normal_total": c.normal_total,
                "suggested_price": c.suggested_price,
                "estimated_margin_pct": c.estimated_margin_pct,
                "rationale": c.rationale,
                "status": c.status,
            }
            for c in combos
        ],
    }


@app.post("/api/owner/ai/combos/generate")
def owner_generate_combos(
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    return {"combos": generate_combo_suggestions(db)}


@app.post("/api/owner/ai/combos/{combo_id}/approve")
def owner_approve_combo(
    combo_id: int,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    combo = db.query(AIComboSuggestion).filter(AIComboSuggestion.id == combo_id).first()
    if not combo:
        raise HTTPException(status_code=404, detail="Combo not found")
    combo.status = "APPROVED"
    combo.decided_at = datetime.now(timezone.utc).isoformat()
    combo.decided_by = owner.get("sub", "owner")
    db.commit()
    return {"id": combo.id, "status": combo.status}


@app.post("/api/owner/ai/combos/{combo_id}/dismiss")
def owner_dismiss_combo(
    combo_id: int,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    combo = db.query(AIComboSuggestion).filter(AIComboSuggestion.id == combo_id).first()
    if not combo:
        raise HTTPException(status_code=404, detail="Combo not found")
    combo.status = "DISMISSED"
    combo.decided_at = datetime.now(timezone.utc).isoformat()
    combo.decided_by = owner.get("sub", "owner")
    db.commit()
    return {"id": combo.id, "status": combo.status}


@app.get("/api/owner/ai/demand-forecast")
def owner_demand_forecast(
    days: int = 7,
    _owner: dict = Depends(require_role("OWNER")),
):
    return forecast_demand(max(1, min(14, days)))


@app.post("/api/owner/ai/retrain")
@limiter.limit("2/minute")
def owner_retrain_ai(request: Request, _owner: dict = Depends(require_role("OWNER"))):
    return run_training_pipeline()


@app.get("/api/owner/ai/model-runs")
def owner_model_runs(_owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    runs = db.query(AIModelRun).order_by(AIModelRun.id.desc()).limit(12).all()
    return [
        {
            "id": r.id,
            "model_name": r.model_name,
            "row_count": r.row_count,
            "is_bootstrap": r.is_bootstrap,
            "metrics": json.loads(r.metrics_json or "{}"),
            "trained_at": r.trained_at,
        }
        for r in runs
    ]


# --- Phase 3: Owner Menu CRUD, Image Upload, Chef Stock Control & Combos ---
class OwnerMenuCreateRequest(BaseModel):
    name: str
    diet_type: str = "VEG"
    category: str = "CURRIES"
    station: str = "MAIN_KITCHEN"
    price: float
    cost_price: Optional[float] = None
    base_prep_mins: int = 12
    spice_level: str = "MEDIUM"
    ingredients: List[str] = []
    allergens: List[str] = []
    is_jain_adaptable: bool = False
    image_url: Optional[str] = None
    in_stock: bool = True


class OwnerMenuUpdateRequest(BaseModel):
    name: Optional[str] = None
    diet_type: Optional[str] = None
    category: Optional[str] = None
    station: Optional[str] = None
    price: Optional[float] = None
    cost_price: Optional[float] = None
    base_prep_mins: Optional[int] = None
    spice_level: Optional[str] = None
    ingredients: Optional[List[str]] = None
    allergens: Optional[List[str]] = None
    is_jain_adaptable: Optional[bool] = None
    image_url: Optional[str] = None
    in_stock: Optional[bool] = None


class StockToggleRequest(BaseModel):
    is_available: bool
    reason: Optional[str] = None


class ComboItemInput(BaseModel):
    menu_item_id: int
    qty: int = 1


class ComboCreateRequest(BaseModel):
    title: str
    description: str = ""
    diet_type: str = "VEG"
    items: List[ComboItemInput]
    combo_price: float
    image_url: Optional[str] = None
    target_days: str = "ALL_DAYS"
    is_active: bool = True


def _log_menu_audit(
    db: Session,
    item: MenuItem,
    action: str,
    old_val: dict | None,
    new_val: dict | None,
    reason: str | None,
    actor: dict,
):
    db.add(
        MenuAuditLog(
            menu_item_id=item.id,
            dish_name=item.name,
            action=action,
            old_value_json=json.dumps(old_val) if old_val else None,
            new_value_json=json.dumps(new_val) if new_val else None,
            reason=reason,
            actor_user_id=actor.get("uid"),
            actor_name=actor.get("name", actor.get("sub", "Staff")),
            actor_role=actor.get("role", "OWNER"),
        )
    )


@app.post("/api/owner/uploads/dish-image")
@limiter.limit("20/minute")
async def upload_dish_image(
    request: Request,
    file: UploadFile = File(...),
    _owner: dict = Depends(require_role("OWNER")),
):
    data = await file.read()
    if len(data) > 3 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Image exceeds 3 MB limit")

    # Magic-byte validation (JPEG, PNG, WebP only)
    ext = None
    if data.startswith(b"\xff\xd8\xff"):
        ext = "jpg"
    elif data.startswith(b"\x89PNG\r\n\x1a\n"):
        ext = "png"
    elif data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        ext = "webp"
    if not ext:
        raise HTTPException(status_code=400, detail="Invalid image format. Only JPEG, PNG, and WebP allowed.")

    filename = f"{uuid.uuid4().hex}.{ext}"
    dest = UPLOADS_DIR / filename
    dest.write_bytes(data)
    return {"image_url": f"/uploads/dishes/{filename}"}


@app.get("/api/owner/menu")
def owner_list_menu(
    include_archived: bool = False,
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    q = db.query(MenuItem)
    if not include_archived:
        q = q.filter(MenuItem.is_archived == False)
    items = q.order_by(MenuItem.id.asc()).all()
    return [
        {
            "id": i.id,
            "name": i.name,
            "diet_type": i.diet_type,
            "category": i.category,
            "station": i.station,
            "price": i.price,
            "cost_price": i.cost_price,
            "in_stock": i.in_stock,
            "is_archived": i.is_archived,
            "sold_out_reason": i.sold_out_reason,
            "stock_updated_by_name": i.stock_updated_by_name,
            "stock_updated_by_role": i.stock_updated_by_role,
            "stock_updated_at": i.stock_updated_at,
            "base_prep_mins": i.base_prep_mins,
            "spice_level": i.spice_level,
            "ingredients": json.loads(i.ingredients_json or "[]"),
            "allergens": json.loads(i.allergens_json or "[]"),
            "is_jain_adaptable": i.is_jain_adaptable,
            "image_url": i.image_url,
        }
        for i in items
    ]


@app.post("/api/owner/menu")
async def owner_create_menu_item(
    payload: OwnerMenuCreateRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    if payload.price <= 0:
        raise HTTPException(status_code=400, detail="Price must be positive")
    now_iso = datetime.now(timezone.utc).isoformat()
    item = MenuItem(
        name=payload.name.strip(),
        diet_type=payload.diet_type.upper(),
        category=payload.category.upper(),
        station=payload.station.upper(),
        price=payload.price,
        cost_price=payload.cost_price or round(payload.price * 0.38, 2),
        base_prep_mins=payload.base_prep_mins,
        spice_level=payload.spice_level.upper(),
        ingredients_json=json.dumps(payload.ingredients),
        allergens_json=json.dumps(payload.allergens),
        is_jain_adaptable=payload.is_jain_adaptable,
        image_url=payload.image_url,
        in_stock=payload.in_stock,
        created_at=now_iso,
        updated_at=now_iso,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    _log_menu_audit(db, item, "CREATE", None, {"price": item.price, "in_stock": item.in_stock}, None, owner)
    db.commit()
    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    await manager.broadcast_all_tables({"event": "MENU_UPDATED", "item_id": item.id})
    return {"id": item.id, "name": item.name, "price": item.price}


@app.put("/api/owner/menu/{item_id}")
async def owner_update_menu_item(
    item_id: int,
    payload: OwnerMenuUpdateRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    old_price = item.price
    for field in ("name", "diet_type", "category", "station", "price", "cost_price", "base_prep_mins", "spice_level", "is_jain_adaptable", "image_url", "in_stock"):
        val = getattr(payload, field)
        if val is not None:
            setattr(item, field, val)
    if payload.ingredients is not None:
        item.ingredients_json = json.dumps(payload.ingredients)
    if payload.allergens is not None:
        item.allergens_json = json.dumps(payload.allergens)
    item.updated_at = datetime.now(timezone.utc).isoformat()
    action = "PRICE_CHANGE" if (payload.price is not None and payload.price != old_price) else "UPDATE"
    _log_menu_audit(db, item, action, {"price": old_price}, {"price": item.price}, None, owner)
    db.commit()
    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    await manager.broadcast_all_tables({"event": "MENU_UPDATED", "item_id": item.id, "price": item.price})
    return {"id": item.id, "name": item.name, "price": item.price}


@app.delete("/api/owner/menu/{item_id}")
async def owner_archive_menu_item(
    item_id: int,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    item.is_archived = True
    item.in_stock = False
    _log_menu_audit(db, item, "ARCHIVE", None, {"is_archived": True}, None, owner)
    db.commit()
    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    await manager.broadcast_all_tables({"event": "MENU_UPDATED", "item_id": item.id})
    return {"id": item.id, "is_archived": True}


@app.get("/api/owner/menu/audit-logs")
def owner_menu_audit_logs(
    _owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    logs = db.query(MenuAuditLog).order_by(MenuAuditLog.id.desc()).limit(50).all()
    return [
        {
            "id": l.id,
            "menu_item_id": l.menu_item_id,
            "dish_name": l.dish_name,
            "action": l.action,
            "old_value": json.loads(l.old_value_json) if l.old_value_json else None,
            "new_value": json.loads(l.new_value_json) if l.new_value_json else None,
            "reason": l.reason,
            "actor_name": l.actor_name,
            "actor_role": l.actor_role,
            "created_at": l.created_at,
        }
        for l in logs
    ]


@app.get("/api/kitchen/menu/stock")
def kitchen_menu_stock(
    _user: dict = Depends(require_role("KITCHEN", "OWNER")),
    db: Session = Depends(get_db),
):
    items = db.query(MenuItem).filter(MenuItem.is_archived == False).order_by(MenuItem.id.asc()).all()
    return [
        {
            "id": i.id,
            "name": i.name,
            "category": i.category,
            "diet_type": i.diet_type,
            "in_stock": i.in_stock,
            "sold_out_reason": i.sold_out_reason,
            "stock_updated_by_name": i.stock_updated_by_name,
            "stock_updated_by_role": i.stock_updated_by_role,
            "stock_updated_at": i.stock_updated_at,
            "image_url": i.image_url,
        }
        for i in items
    ]


@app.patch("/api/kitchen/menu/{item_id}/stock")
async def kitchen_toggle_menu_stock(
    item_id: int,
    payload: StockToggleRequest,
    user: dict = Depends(require_role("KITCHEN", "OWNER")),
    db: Session = Depends(get_db),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id, MenuItem.is_archived == False).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    now_iso = datetime.now(timezone.utc).isoformat()
    old_stock = item.in_stock
    item.in_stock = payload.is_available
    item.sold_out_reason = None if payload.is_available else (payload.reason or "Sold out by kitchen")
    item.stock_updated_by_name = user.get("name", user.get("sub", "Chef"))
    item.stock_updated_by_role = user.get("role", "KITCHEN")
    item.stock_updated_at = now_iso
    _log_menu_audit(
        db,
        item,
        "STOCK_IN" if payload.is_available else "STOCK_OUT",
        {"in_stock": old_stock},
        {"in_stock": item.in_stock},
        item.sold_out_reason,
        user,
    )
    db.commit()
    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    event_payload = {
        "event": "MENU_STOCK_UPDATED",
        "item_id": item.id,
        "in_stock": item.in_stock,
        "sold_out_reason": item.sold_out_reason,
        "updated_by": item.stock_updated_by_name,
    }
    await manager.broadcast_all_tables(event_payload)
    await manager.broadcast("kitchen", event_payload)
    await manager.broadcast("waiter", event_payload)
    return event_payload


@app.get("/api/combos")
def list_public_combos(diet_mode: str = "ALL", db: Session = Depends(get_db)):
    combos = db.query(Combo).filter(Combo.is_active == True, Combo.is_archived == False).all()
    all_items = {i.id: i for i in db.query(MenuItem).all()}
    out = []
    for c in combos:
        if diet_mode == "VEG" and c.diet_type != "VEG":
            continue
        if diet_mode == "NON_VEG" and c.diet_type == "VEG":
            continue
        comp = json.loads(c.items_json or "[]")
        unavailable = []
        comp_details = []
        for entry in comp:
            mi = all_items.get(entry.get("menu_item_id"))
            if mi:
                comp_details.append({"id": mi.id, "name": mi.name, "qty": entry.get("qty", 1), "in_stock": mi.in_stock})
                if not mi.in_stock or mi.is_archived:
                    unavailable.append(mi.name)
        out.append(
            {
                "id": c.id,
                "title": c.title,
                "description": c.description,
                "diet_type": c.diet_type,
                "items": comp_details,
                "normal_total": c.normal_total,
                "combo_price": c.combo_price,
                "image_url": c.image_url,
                "is_orderable": len(unavailable) == 0,
                "unavailable_item_names": unavailable,
            }
        )
    return out


@app.get("/api/owner/combos")
def owner_list_combos(_owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    combos = db.query(Combo).filter(Combo.is_archived == False).order_by(Combo.id.desc()).all()
    return [
        {
            "id": c.id,
            "title": c.title,
            "description": c.description,
            "diet_type": c.diet_type,
            "items": json.loads(c.items_json or "[]"),
            "normal_total": c.normal_total,
            "combo_price": c.combo_price,
            "is_active": c.is_active,
            "target_days": c.target_days,
        }
        for c in combos
    ]


@app.post("/api/owner/combos")
def owner_create_combo(
    payload: ComboCreateRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    if len(payload.items) < 2:
        raise HTTPException(status_code=400, detail="Combo must include at least 2 dishes")
    normal_total = 0.0
    for entry in payload.items:
        mi = db.query(MenuItem).filter(MenuItem.id == entry.menu_item_id, MenuItem.is_archived == False).first()
        if not mi:
            raise HTTPException(status_code=404, detail=f"Menu item {entry.menu_item_id} not found")
        if payload.diet_type.upper() == "VEG" and mi.diet_type == "NON_VEG":
            raise HTTPException(status_code=400, detail=f"VEG combo cannot contain Non-Veg item '{mi.name}'")
        normal_total += mi.price * entry.qty

    c = Combo(
        title=payload.title.strip(),
        description=payload.description.strip(),
        diet_type=payload.diet_type.upper(),
        items_json=json.dumps([i.model_dump() for i in payload.items]),
        normal_total=round(normal_total, 2),
        combo_price=payload.combo_price,
        image_url=payload.image_url,
        target_days=payload.target_days,
        is_active=payload.is_active,
        created_by=owner.get("sub", "owner"),
    )
    db.add(c)
    db.commit()
    db.refresh(c)
    return {"id": c.id, "title": c.title, "combo_price": c.combo_price}


@app.patch("/api/owner/combos/{combo_id}/toggle")
def owner_toggle_combo(combo_id: int, _owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    c = db.query(Combo).filter(Combo.id == combo_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Combo not found")
    c.is_active = not c.is_active
    db.commit()
    return {"id": c.id, "is_active": c.is_active}


@app.delete("/api/owner/combos/{combo_id}")
def owner_delete_combo(combo_id: int, _owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    c = db.query(Combo).filter(Combo.id == combo_id).first()
    if not c:
        raise HTTPException(status_code=404, detail="Combo not found")
    c.is_archived = True
    c.is_active = False
    db.commit()
    return {"id": c.id, "is_archived": True}


# --- Phase 2 & 3: Owner Staff Management (Change Login ID + Undo) & Price Patch ---
class PricePatchRequest(BaseModel):
    price: float
    cost_price: Optional[float] = None
    reason: Optional[str] = None


class OwnerStaffCreateRequest(BaseModel):
    username: str
    full_name: str
    role: str
    password: str


class OwnerStaffUpdateRequest(BaseModel):
    username: Optional[str] = None
    full_name: Optional[str] = None
    role: Optional[str] = None
    is_active: Optional[bool] = None
    new_password: Optional[str] = None


@app.patch("/api/owner/menu/{item_id}/price")
async def owner_patch_menu_price(
    item_id: int,
    payload: PricePatchRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    if payload.price <= 0 or payload.price > 50000:
        raise HTTPException(status_code=400, detail="Price must be between 1 and 50000")
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")

    old_val = {"price": item.price, "cost_price": item.cost_price}
    item.price = float(payload.price)
    if payload.cost_price is not None and payload.cost_price >= 0:
        item.cost_price = float(payload.cost_price)
    item.updated_at = datetime.now(timezone.utc).isoformat()
    new_val = {"price": item.price, "cost_price": item.cost_price}

    log = MenuAuditLog(
        menu_item_id=item.id,
        dish_name=item.name,
        action="PRICE_CHANGE",
        old_value_json=json.dumps(old_val),
        new_value_json=json.dumps(new_val),
        reason=payload.reason,
        actor_user_id=owner.get("uid"),
        actor_name=owner.get("name", owner.get("sub", "Owner")),
        actor_role="OWNER",
    )
    db.add(log)
    db.commit()
    db.refresh(log)

    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    await manager.broadcast_all_tables({"event": "MENU_UPDATED", "item_id": item.id, "price": item.price})
    return {"id": item.id, "name": item.name, "price": item.price, "cost_price": item.cost_price, "audit_log_id": log.id}


@app.post("/api/owner/menu/audit-logs/{log_id}/undo")
async def owner_undo_menu_audit(
    log_id: int,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    log = db.query(MenuAuditLog).filter(MenuAuditLog.id == log_id).first()
    if not log or not log.old_value_json:
        raise HTTPException(status_code=404, detail="Reversible audit log not found")
    item = db.query(MenuItem).filter(MenuItem.id == log.menu_item_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Menu item not found")
    old_val = json.loads(log.old_value_json)
    if "price" in old_val and old_val["price"] is not None:
        item.price = float(old_val["price"])
    if "cost_price" in old_val and old_val["cost_price"] is not None:
        item.cost_price = float(old_val["cost_price"])
    item.updated_at = datetime.now(timezone.utc).isoformat()
    db.commit()
    await cache_invalidate_prefix("menu:")
    await cache_invalidate_prefix("rag:")
    await manager.broadcast_all_tables({"event": "MENU_UPDATED", "item_id": item.id, "price": item.price})
    return {"id": item.id, "price": item.price, "cost_price": item.cost_price}


@app.post("/api/owner/staff")
def owner_create_staff(
    payload: OwnerStaffCreateRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    uname = payload.username.strip().lower()
    if len(uname) < 3 or len(uname) > 32:
        raise HTTPException(status_code=400, detail="Username must be 3-32 characters")
    if len(payload.password) < 8:
        raise HTTPException(status_code=400, detail="Password must be at least 8 characters")
    if payload.role.upper() not in ("WAITER", "KITCHEN", "BILLING", "OWNER"):
        raise HTTPException(status_code=400, detail="Invalid role")

    existing = db.query(StaffUser).filter(StaffUser.username == uname).first()
    if existing:
        if existing.is_archived:
            raise HTTPException(status_code=409, detail="Login ID belongs to an archived account — restore it or choose a different ID")
        raise HTTPException(status_code=409, detail="Login ID already exists")

    from auth import hash_password
    u = StaffUser(
        username=uname,
        password_hash=hash_password(payload.password),
        role=payload.role.upper(),
        full_name=payload.full_name.strip(),
        is_active=True,
        is_on_shift=True,
        token_version=1,
        is_archived=False,
    )
    db.add(u)
    db.commit()
    db.refresh(u)

    log = StaffAuditLog(
        target_user_id=u.id,
        action="CREATE",
        summary=f"Created staff {u.username} ({u.role})",
        before_state_json=None,
        after_state_json=json.dumps({"username": u.username, "role": u.role, "full_name": u.full_name}),
        actor_user_id=owner.get("uid"),
        actor_name=owner.get("name", owner.get("sub", "Owner")),
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"staff": {"id": u.id, "username": u.username, "role": u.role, "full_name": u.full_name}, "audit_log_id": log.id}


@app.patch("/api/owner/staff/{staff_id}")
def owner_update_staff(
    staff_id: int,
    payload: OwnerStaffUpdateRequest,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    u = db.query(StaffUser).filter(StaffUser.id == staff_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Staff user not found")

    before = {
        "username": u.username,
        "full_name": u.full_name,
        "role": u.role,
        "is_active": u.is_active,
        "is_archived": u.is_archived,
    }
    action = "UPDATE"
    summary = f"Updated {u.username}"

    if payload.username is not None:
        new_uname = payload.username.strip().lower()
        if new_uname != u.username:
            dup = db.query(StaffUser).filter(StaffUser.username == new_uname, StaffUser.id != u.id).first()
            if dup:
                raise HTTPException(status_code=409, detail="Login ID already in use")
            u.previous_username = u.username
            u.username = new_uname
            action = "CHANGE_LOGIN_ID"
            summary = f"Login ID changed: {before['username']} → {new_uname}"

    if payload.full_name is not None:
        u.full_name = payload.full_name.strip()
    if payload.role is not None:
        u.role = payload.role.upper()
    if payload.is_active is not None:
        u.is_active = payload.is_active
    if payload.new_password:
        from auth import hash_password
        u.password_hash = hash_password(payload.new_password)

    u.token_version = (u.token_version or 1) + 1
    u.updated_at = datetime.now(timezone.utc).isoformat()

    log = StaffAuditLog(
        target_user_id=u.id,
        action=action,
        summary=summary,
        before_state_json=json.dumps(before),
        after_state_json=json.dumps({"username": u.username, "full_name": u.full_name, "role": u.role, "is_active": u.is_active}),
        actor_user_id=owner.get("uid"),
        actor_name=owner.get("name", owner.get("sub", "Owner")),
    )
    db.add(log)
    db.commit()
    db.refresh(log)
    return {"staff": {"id": u.id, "username": u.username, "full_name": u.full_name, "role": u.role, "is_active": u.is_active}, "audit_log_id": log.id, "summary": summary}


@app.get("/api/owner/staff/audit-logs")
def owner_staff_audit_logs(_owner: dict = Depends(require_role("OWNER")), db: Session = Depends(get_db)):
    logs = db.query(StaffAuditLog).order_by(StaffAuditLog.id.desc()).limit(30).all()
    return [
        {
            "id": l.id,
            "action": l.action,
            "summary": l.summary,
            "target_user_id": l.target_user_id,
            "actor_name": l.actor_name,
            "is_undone": l.is_undone,
            "can_undo": not l.is_undone and l.action != "UNDO",
            "created_at": l.created_at,
        }
        for l in logs
    ]


@app.post("/api/owner/staff/audit-logs/{log_id}/undo")
def owner_undo_staff_audit(
    log_id: int,
    owner: dict = Depends(require_role("OWNER")),
    db: Session = Depends(get_db),
):
    log = db.query(StaffAuditLog).filter(StaffAuditLog.id == log_id).first()
    if not log:
        raise HTTPException(status_code=404, detail="Audit log not found")
    if log.is_undone:
        raise HTTPException(status_code=409, detail="Already undone")

    u = db.query(StaffUser).filter(StaffUser.id == log.target_user_id).first()
    if not u:
        raise HTTPException(status_code=404, detail="Target staff user not found")

    if log.action == "CREATE":
        u.is_archived = True
        u.is_active = False
    elif log.before_state_json:
        prev = json.loads(log.before_state_json)
        if prev.get("username") and prev["username"] != u.username:
            dup = db.query(StaffUser).filter(StaffUser.username == prev["username"], StaffUser.id != u.id).first()
            if dup:
                raise HTTPException(status_code=409, detail="Cannot undo: previous Login ID is now taken")
            u.username = prev["username"]
        if "full_name" in prev:
            u.full_name = prev["full_name"]
        if "role" in prev:
            u.role = prev["role"]
        if "is_active" in prev:
            u.is_active = prev["is_active"]
        if "is_archived" in prev:
            u.is_archived = prev["is_archived"]

    u.token_version = (u.token_version or 1) + 1
    log.is_undone = True
    log.undone_at = datetime.now(timezone.utc).isoformat()
    db.add(
        StaffAuditLog(
            target_user_id=u.id,
            action="UNDO",
            summary=f"Undid: {log.summary}",
            actor_user_id=owner.get("uid"),
            actor_name=owner.get("name", owner.get("sub", "Owner")),
        )
    )
    db.commit()
    return {"summary": f"Undid: {log.summary}"}
