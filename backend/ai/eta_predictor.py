from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from models import OrderBatch


def predict_batch_eta(db: Session, items: list[dict]) -> dict:
    active_batches = (
        db.query(OrderBatch)
        .filter(OrderBatch.approval_status == "APPROVED", OrderBatch.status.in_(["NEW", "PREPARING"]))
        .count()
    )
    total_qty = sum(int(i.get("qty", 1)) for i in items)
    stations = len({i.get("station", "MAIN_KITCHEN") for i in items})
    base_est = 10 + min(15, total_qty * 2) + (stations * 2) + (active_batches * 2)
    eta_min = max(8, base_est - 2)
    eta_max = eta_min + 5
    ready_at = (datetime.now(timezone.utc) + timedelta(minutes=eta_max)).isoformat()
    queue_label = "Light" if active_batches <= 2 else ("Moderate" if active_batches <= 5 else "Busy")
    return {
        "eta_min_minutes": eta_min,
        "eta_max_minutes": eta_max,
        "estimated_prep_minutes": eta_max,
        "estimated_ready_at": ready_at,
        "active_batches": active_batches,
        "queue_load": f"{queue_label} · {active_batches} active batches",
    }
