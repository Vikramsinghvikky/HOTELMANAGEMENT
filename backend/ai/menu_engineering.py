import json
from datetime import datetime, timedelta, timezone
from sqlalchemy.orm import Session
from models import AIComboSuggestion, MenuItem, OrderBatch


def compute_menu_engineering(db: Session, window_days: int = 30) -> dict:
    cutoff = (datetime.now(timezone.utc) - timedelta(days=window_days)).isoformat()
    items = db.query(MenuItem).all()
    batches = (
        db.query(OrderBatch)
        .filter(OrderBatch.created_at >= cutoff, OrderBatch.status.notin_(["CANCELLED", "REJECTED"]))
        .all()
    )

    counts = {i.id: 0 for i in items}
    for b in batches:
        for it in json.loads(b.items_json or "[]"):
            iid = it.get("item_id")
            if iid in counts:
                counts[iid] += int(it.get("qty", 1))

    total_sold = sum(counts.values())
    is_bootstrap = total_sold < 15
    n_items = max(1, len(items))
    pop_threshold = (0.7 / n_items) * 100.0

    rows = []
    margins = []
    for idx, i in enumerate(items):
        qty = counts[i.id] if not is_bootstrap else (18 - (idx % 7) * 2)
        cost = float(i.cost_price if i.cost_price is not None else round(i.price * 0.38, 2))
        margin = round(float(i.price) - cost, 2)
        margins.append(margin)
        rows.append({"item": i, "qty": qty, "cost_price": cost, "margin": margin})

    total_qty = max(1, sum(r["qty"] for r in rows))
    avg_margin = sum(margins) / max(1, len(margins))

    matrix = []
    for r in rows:
        pop_pct = round((r["qty"] / total_qty) * 100.0, 2)
        high_pop = pop_pct >= pop_threshold
        high_margin = r["margin"] >= avg_margin
        if high_pop and high_margin:
            quadrant = "STAR"
        elif high_pop and not high_margin:
            quadrant = "PLOWHORSE"
        elif not high_pop and high_margin:
            quadrant = "PUZZLE"
        else:
            quadrant = "DOG"

        matrix.append(
            {
                "id": r["item"].id,
                "name": r["item"].name,
                "category": r["item"].category,
                "price": r["item"].price,
                "cost_price": r["cost_price"],
                "margin": r["margin"],
                "qty_sold": r["qty"],
                "popularity_pct": pop_pct,
                "quadrant": quadrant,
            }
        )

    return {
        "window_days": window_days,
        "is_bootstrap": is_bootstrap,
        "avg_margin": round(avg_margin, 2),
        "pop_threshold_pct": round(pop_threshold, 2),
        "items": matrix,
    }


def generate_combo_suggestions(db: Session) -> list[dict]:
    eng = compute_menu_engineering(db, 30)
    stars = [i for i in eng["items"] if i["quadrant"] in ("STAR", "PLOWHORSE")]
    puzzles = [i for i in eng["items"] if i["quadrant"] == "PUZZLE"]
    if not stars or not puzzles:
        return []

    anchor = stars[0]
    side = puzzles[0]
    normal_total = round(anchor["price"] + side["price"], 2)
    suggested_price = round(normal_total * 0.9, 0)
    total_cost = anchor["cost_price"] + side["cost_price"]
    margin_pct = round(((suggested_price - total_cost) / max(1, suggested_price)) * 100.0, 1)

    combo = AIComboSuggestion(
        title=f"Weekday {anchor['name']} + {side['name']} Combo",
        description=f"Pair popular {anchor['name']} with high-margin {side['name']}.",
        target_days="Mon-Thu",
        items_json=json.dumps([
            {"item_id": anchor["id"], "name": anchor["name"], "qty": 1},
            {"item_id": side["id"], "name": side["name"], "qty": 1},
        ]),
        normal_total=normal_total,
        suggested_price=suggested_price,
        estimated_margin_pct=margin_pct,
        rationale="Boosts Puzzle item visibility while preserving healthy contribution margin.",
        status="PENDING",
    )
    db.add(combo)
    db.commit()
    db.refresh(combo)
    return [
        {
            "id": combo.id,
            "title": combo.title,
            "description": combo.description,
            "target_days": combo.target_days,
            "normal_total": combo.normal_total,
            "suggested_price": combo.suggested_price,
            "estimated_margin_pct": combo.estimated_margin_pct,
            "rationale": combo.rationale,
            "status": combo.status,
        }
    ]
