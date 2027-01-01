import json
from typing import List
from models import MenuItem

RESTRICTION_KEYWORDS = {
    "peanut": ["peanut", "groundnut"],
    "tree_nut": ["cashew", "almond", "pistachio", "walnut", "nut"],
    "dairy": ["milk", "cream", "butter", "ghee", "paneer", "yogurt", "dahi", "khoya", "cheese", "buttermilk"],
    "gluten": ["wheat", "maida", "flour", "naan", "roti", "paratha", "kulcha"],
    "soy": ["soy", "soya"],
    "egg": ["egg"],
    "shellfish": ["prawn", "shrimp", "crab"],
    "fish": ["fish"],
    "garlic": ["garlic"],
    "onion": ["onion"],
    "jain_no_onion_garlic": ["onion", "garlic", "potato", "carrot"],
}


def parse_restrictions_text(text: str) -> List[str]:
    low = (text or "").lower()
    found = []
    for key, kws in RESTRICTION_KEYWORDS.items():
        if key in low or any(kw in low for kw in kws):
            found.append(key)
    if "jain" in low and "jain_no_onion_garlic" not in found:
        found.append("jain_no_onion_garlic")
    return list(dict.fromkeys(found))


def check_dish_safety(item: MenuItem, restrictions: List[str]) -> dict:
    if not restrictions:
        return {"status": "SAFE", "matched": [], "note": None}

    allergens = set(json.loads(item.allergens_json or "[]"))
    ingredients = " ".join(json.loads(item.ingredients_json or "[]")).lower()

    matched = []
    for r in restrictions:
        r_low = r.lower().strip()
        if r_low == "jain_no_onion_garlic":
            if not item.is_jain_adaptable:
                matched.append("non_jain")
        elif r_low in allergens or any(kw in ingredients for kw in RESTRICTION_KEYWORDS.get(r_low, [r_low])):
            matched.append(r_low)

    if matched:
        if matched == ["non_jain"] or (set(matched) <= {"onion", "garlic"} and item.is_jain_adaptable):
            return {
                "status": "ADAPTABLE",
                "matched": matched,
                "note": "Can be prepared Jain / without onion-garlic on request",
            }
        return {
            "status": "RISK",
            "matched": matched,
            "note": f"Contains {', '.join(matched)}",
        }
    return {"status": "SAFE", "matched": [], "note": None}
