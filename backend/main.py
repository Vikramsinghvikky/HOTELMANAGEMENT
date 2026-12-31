import json
import math
import uuid
from datetime import datetime, timedelta, timezone
from typing import Dict, List, Optional

from fastapi import Depends, FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from sqlalchemy.orm import Session

from database import Base, SessionLocal, engine, get_db
from ml_engine import ml_engine
from models import Bill, DiningTable, MenuItem, OrderBatch, RestaurantSettings, Review, SecurityEvent, StaffUser
from seed import ensure_sqlite_columns, seed_database
from config import DEV_BYPASS_GPS
from geofence import check_geofence, check_geofence_detailed, get_active_hotel_location
from anti_vpn import check_ip_vpn_or_proxy, check_gps_telemetry_spoof
from auth import verify_password, create_access_token, require_role

Base.metadata.create_all(bind=engine)

app = FastAPI(title="SmartDine OS Backend", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allow_headers=["Authorization", "Content-Type", "Accept", "Origin"],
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
                detail="Access Denied — Staff must be inside the restaurant to log in.",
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
    if not (50 <= payload.max_accuracy_meters <= 500):
        raise HTTPException(status_code=400, detail="Max GPS accuracy must be between 50m and 500m")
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
