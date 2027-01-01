import json
from models import MenuItem

DISH_METADATA = {
    "Paneer Tikka": ("MEDIUM", ["paneer", "yogurt", "bell pepper", "kashmiri chili"], ["dairy"], True),
    "Chicken Seekh Kebab": ("SPICY", ["chicken", "coriander", "ginger", "garlic"], ["garlic", "onion"], False),
    "Hara Bhara Kebab": ("MILD", ["spinach", "green peas", "potato", "cashew"], ["tree_nut"], True),
    "Tandoori Mushroom": ("MEDIUM", ["mushroom", "yogurt", "ajwain", "garam masala"], ["dairy"], True),
    "Amritsari Fish Tikka": ("SPICY", ["fish", "ajwain", "gram flour", "lemon"], ["fish"], False),
    "Crispy Corn Chaat": ("MEDIUM", ["sweet corn", "cornflour", "chaat masala", "lemon"], [], True),
    "Butter Chicken": ("MILD", ["chicken", "tomato", "butter", "cream", "cashew"], ["dairy", "tree_nut"], False),
    "Paneer Butter Masala": ("MILD", ["paneer", "tomato", "butter", "cream", "cashew"], ["dairy", "tree_nut"], True),
    "Kadai Paneer": ("SPICY", ["paneer", "capsicum", "tomato", "coriander seeds"], ["dairy"], True),
    "Mutton Rogan Josh": ("SPICY", ["mutton", "yogurt", "kashmiri chili", "cardamom"], ["dairy"], False),
    "Palak Paneer": ("MILD", ["spinach", "paneer", "garlic", "cream"], ["dairy", "garlic"], True),
    "Malai Kofta": ("MILD", ["paneer", "potato", "cashew", "cream"], ["dairy", "tree_nut"], True),
    "Dal Makhani": ("MILD", ["black urad dal", "butter", "cream", "tomato"], ["dairy"], True),
    "Dal Tadka": ("MEDIUM", ["toor dal", "ghee", "cumin", "garlic"], ["dairy", "garlic"], True),
    "Jeera Basmati": ("MILD", ["basmati rice", "cumin", "ghee"], ["dairy"], True),
    "Subz Dum Biryani": ("MEDIUM", ["basmati rice", "mixed vegetables", "saffron", "ghee"], ["dairy"], True),
    "Hyderabadi Chicken Biryani": ("SPICY", ["basmati rice", "chicken", "saffron", "mint", "ghee"], ["dairy"], False),
    "Kashmiri Pulao": ("MILD", ["basmati rice", "saffron", "cashew", "almonds", "ghee"], ["dairy", "tree_nut"], True),
    "Butter Garlic Naan": ("MILD", ["refined flour", "butter", "garlic", "yogurt"], ["gluten", "dairy", "garlic"], False),
    "Lachha Paratha": ("MILD", ["whole wheat", "ghee"], ["gluten", "dairy"], True),
    "Tandoori Roti": ("MILD", ["whole wheat"], ["gluten"], True),
    "Cheese Chili Kulcha": ("MEDIUM", ["refined flour", "cheddar", "green chili", "butter"], ["gluten", "dairy"], True),
    "Mango Lassi": ("MILD", ["alphonso mango", "yogurt", "cardamom"], ["dairy"], True),
    "Masala Chaas": ("MILD", ["buttermilk", "cumin", "mint"], ["dairy"], True),
    "Matka Malai Kulfi": ("MILD", ["reduced milk", "cardamom", "pistachio"], ["dairy", "tree_nut"], True),
    "Warm Gulab Jamun": ("MILD", ["khoya", "refined flour", "cardamom", "sugar syrup"], ["dairy", "gluten"], True),
}


def backfill_menu_metadata(db):
    items = db.query(MenuItem).all()
    changed = False
    for item in items:
        if item.cost_price is None or item.cost_price <= 0:
            item.cost_price = round(float(item.price) * 0.38, 2)
            changed = True
        meta = DISH_METADATA.get(item.name)
        if meta and (not item.ingredients_json or item.ingredients_json == "[]"):
            spice, ingr, aller, jain = meta
            item.spice_level = spice
            item.ingredients_json = json.dumps(ingr)
            item.allergens_json = json.dumps(aller)
            item.is_jain_adaptable = jain
            changed = True
    if changed:
        db.commit()
