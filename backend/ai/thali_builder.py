from typing import List
from sqlalchemy.orm import Session
from models import MenuItem
from ai.allergy_guard import check_dish_safety

SHARED_CATS = {"BEVERAGES", "DRINKS", "ICE_CREAM", "DESSERTS"}


def build_group_thali(
    db: Session,
    headcount: int,
    diet_mode: str,
    spice_level: str,
    target_budget: float,
    restrictions: List[str],
    include_drinks: bool = True,
    include_dessert: bool = True,
    budget_mode: str = "BEST_VALUE",
) -> dict:
    headcount = max(1, min(20, int(headcount)))
    target_budget = max(150.0, min(50000.0, float(target_budget)))
    # GST-inclusive ceiling: max pre-GST subtotal
    max_subtotal = target_budget / 1.05

    all_items = db.query(MenuItem).filter(MenuItem.in_stock == True, MenuItem.is_archived == False).all()
    safe_pool = []
    for item in all_items:
        cat_u = (item.category or "").upper()
        is_shared = cat_u in SHARED_CATS
        if diet_mode == "VEG" and item.diet_type != "VEG" and not is_shared:
            continue
        if diet_mode == "NON_VEG" and item.diet_type != "NON_VEG" and not is_shared:
            continue
        if check_dish_safety(item, restrictions)["status"] == "RISK":
            continue
        safe_pool.append(item)

    def _pick(cat_keywords):
        matches = [i for i in safe_pool if any(k in (i.category or "").upper() for k in cat_keywords)]
        if spice_level != "ANY":
            sp_matches = [i for i in matches if i.spice_level == spice_level]
            if sp_matches:
                matches = sp_matches
        if budget_mode == "GRAND_FEAST":
            matches.sort(key=lambda x: -x.price)
        else:
            matches.sort(key=lambda x: x.price)
        return matches

    selected = []
    used_ids = set()
    running = 0.0

    def _add(item, qty=1):
        nonlocal running
        if not item or qty <= 0 or item.id in used_ids:
            return False
        cost = item.price * qty
        if running + cost > max_subtotal:
            return False
        selected.append(
            {
                "id": item.id,
                "name": item.name,
                "category": item.category,
                "diet": item.diet_type,
                "qty": qty,
                "unit_price": item.price,
                "line_total": round(cost, 2),
            }
        )
        used_ids.add(item.id)
        running += cost
        return True

    # Realistic per-person portion caps (no blind budget stuffing)
    curry_qty = max(1, (headcount + 1) // 2)
    bread_qty = min(headcount * 2, max(1, headcount))
    rice_qty = max(1, (headcount + 1) // 2)
    starter_qty = max(1, headcount // 2)

    curries = _pick(["CURRIES", "CURRY"])
    if curries:
        _add(curries[0], curry_qty)
        if budget_mode == "GRAND_FEAST" and len(curries) > 1:
            _add(curries[1], max(1, headcount // 2))

    breads = _pick(["TANDOOR", "BREAD"])
    if breads:
        _add(breads[0], bread_qty)

    rice = _pick(["RICE", "BIRYANI"])
    if rice:
        _add(rice[0], rice_qty)

    starters = _pick(["STARTER"])
    if starters:
        _add(starters[0], starter_qty)
        if budget_mode == "GRAND_FEAST" and len(starters) > 1:
            _add(starters[1], 1)

    if include_drinks:
        drinks = _pick(["BEVERAGES", "DRINKS"])
        if drinks:
            _add(drinks[0], headcount)

    if include_dessert:
        desserts = _pick(["ICE_CREAM", "DESSERT"])
        if desserts:
            _add(desserts[0], max(1, (headcount + 1) // 2))

    subtotal = round(running, 2)
    gst_amount = round(subtotal * 0.05, 2)
    estimated_total = round(subtotal + gst_amount, 2)
    remaining_budget = max(0.0, round(target_budget - estimated_total, 2))
    per_person = round(estimated_total / max(1, headcount), 2)

    return {
        "items": selected,
        "budget_mode": budget_mode,
        "budget_limit": target_budget,
        "subtotal": subtotal,
        "gst_amount": gst_amount,
        "estimated_total": estimated_total,
        "remaining_budget": remaining_budget,
        "per_person_cost": per_person,
        "summary": (
            f"Balanced {headcount}-guest {diet_mode.lower()} thali ({budget_mode.replace('_', ' ').title()}). "
            f"Saved ₹{int(remaining_budget)} under your ₹{int(target_budget)} limit."
        ),
    }
