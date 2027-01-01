from typing import List
from sqlalchemy.orm import Session
from models import MenuItem
from ai.allergy_guard import check_dish_safety

SHARED_CATS = {"BEVERAGES", "DRINKS", "ICE_CREAM", "DESSERTS"}

PAIRING_HINTS = {
    "Butter Garlic Naan": "Classic pairing with rich curries",
    "Mango Lassi": "Cools down spiced tandoor & curries",
    "Masala Chaas": "Refreshing digestive cooler",
    "Matka Malai Kulfi": "Sweet finish after savory mains",
    "Warm Gulab Jamun": "Guest favorite dessert add-on",
}


def get_cart_pairings(
    db: Session,
    cart_item_ids: List[int],
    diet_mode: str = "ALL",
    restrictions: List[str] | None = None,
    limit: int = 4,
) -> list[dict]:
    restrictions = restrictions or []
    cart_set = set(cart_item_ids)
    items = db.query(MenuItem).filter(MenuItem.in_stock == True).all()

    candidates = []
    for item in items:
        if item.id in cart_set:
            continue
        cat_u = (item.category or "").upper()
        is_shared = cat_u in SHARED_CATS
        if diet_mode == "VEG" and item.diet_type != "VEG" and not is_shared:
            continue
        if diet_mode == "NON_VEG" and item.diet_type != "NON_VEG" and not is_shared:
            continue
        if check_dish_safety(item, restrictions)["status"] == "RISK":
            continue
        score = 2.0 if item.name in PAIRING_HINTS else 1.0
        if is_shared:
            score += 0.5
        candidates.append((score, item))

    candidates.sort(key=lambda x: (-x[0], x[1].price))
    return [
        {
            "id": item.id,
            "name": item.name,
            "category": item.category,
            "diet_type": item.diet_type,
            "price": item.price,
            "reason": PAIRING_HINTS.get(item.name, f"Popular {item.category.lower()} pairing"),
        }
        for _, item in candidates[:limit]
    ]
