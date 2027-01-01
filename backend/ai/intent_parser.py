import re

CATEGORY_KEYWORDS = {
    "STARTERS": ["starter", "starters", "tikka", "kebab", "kebabs", "appetizer"],
    "CURRIES": ["curry", "curries", "gravy", "gravies", "masala", "sabzi"],
    "DAL": ["dal", "lentil", "lentils", "makhani", "tadka"],
    "RICE & BIRYANI": ["rice", "biryani", "pulao"],
    "TANDOOR & BREADS": ["naan", "roti", "paratha", "kulcha", "bread", "breads", "tandoor"],
    "BEVERAGES": ["drink", "drinks", "beverage", "beverages", "lassi", "chaas", "chai", "coffee", "cooler", "soda", "thandai"],
    "ICE_CREAM": ["ice cream", "kulfi", "scoop"],
    "DESSERTS": ["dessert", "desserts", "sweet", "sweets", "mithai", "jamun", "rasmalai", "halwa", "brownie", "phirni"],
}


def parse_intent(message: str) -> dict:
    low = (message or "").lower().strip()

    # Small talk
    if low in ("hi", "hello", "hey", "namaste", "hii", "helo"):
        return {"intent": "SMALL_TALK", "categories": [], "max_price": None, "requested_count": 0, "show_all": False, "sort_by": "relevance"}

    # Follow-up
    if any(p in low for p in ("show more", "more options", "next", "cheaper ones", "less spicy")):
        intent = "FOLLOWUP_REFINE"
    elif any(p in low for p in ("combo", "combos", "offer", "offers", "deal")):
        intent = "COMBO_REQUEST"
    elif any(p in low for p in ("compare", " vs ", "versus")):
        intent = "COMPARISON"
    elif any(p in low for p in ("cheapest", "lowest price", "most expensive", "under ₹", "under rs", "under ")):
        intent = "PRICE_EXTREMES"
    elif any(p in low for p in ("tell me about", "ingredients of", "what is in", "does ")):
        intent = "SINGLE_DISH_INFO"
    elif any(p in low for p in ("allergy", "allergic", "peanut", "dairy", "gluten", "jain")):
        intent = "ALLERGY_SAFETY"
    elif any(p in low for p in ("show all", "list ", "what ", "all ")) and any(
        kw in low for kws in CATEGORY_KEYWORDS.values() for kw in kws
    ):
        intent = "CATEGORY_LIST"
    else:
        intent = "FILTERED_SEARCH"

    categories = []
    for cat, kws in CATEGORY_KEYWORDS.items():
        if any(kw in low for kw in kws):
            categories.append(cat)

    max_price = None
    m_price = re.search(r"(?:under|below|less than|<=?)\s*(?:₹|rs\.?|inr)?\s*(\d+)", low)
    if m_price:
        max_price = float(m_price.group(1))

    requested_count = None
    m_cnt = re.search(r"\b(?:give me|show|top|best)\s+(\d{1,2})\b", low)
    if m_cnt:
        requested_count = min(25, max(1, int(m_cnt.group(1))))

    sort_by = "price_asc" if "cheapest" in low else ("price_desc" if "most expensive" in low else "relevance")
    show_all = intent == "CATEGORY_LIST" or "show all" in low

    return {
        "intent": intent,
        "categories": categories,
        "max_price": max_price,
        "requested_count": requested_count,
        "show_all": show_all,
        "sort_by": sort_by,
    }
