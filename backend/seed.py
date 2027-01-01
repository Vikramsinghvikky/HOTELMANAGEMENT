import random
import uuid
from sqlalchemy.orm import Session
from models import DiningTable, MenuItem, RestaurantSettings, StaffUser
from auth import hash_password
from config import (
    RESTAURANT_LAT,
    RESTAURANT_LNG,
    GEOFENCE_RADIUS_METERS,
    MAX_GPS_ACCURACY_METERS,
)


SEED_MENU = [
    # Starters (6)
    ("Paneer Tikka", "VEG", "Starters", "TANDOOR", 240.0, 12),
    ("Chicken Seekh Kebab", "NON_VEG", "Starters", "TANDOOR", 290.0, 14),
    ("Hara Bhara Kebab", "VEG", "Starters", "MAIN_KITCHEN", 210.0, 10),
    ("Tandoori Mushroom", "VEG", "Starters", "TANDOOR", 230.0, 11),
    ("Amritsari Fish Tikka", "NON_VEG", "Starters", "TANDOOR", 320.0, 14),
    ("Crispy Corn Chaat", "VEG", "Starters", "MAIN_KITCHEN", 190.0, 8),

    # Curries (6)
    ("Butter Chicken", "NON_VEG", "Curries", "MAIN_KITCHEN", 280.0, 14),
    ("Paneer Butter Masala", "VEG", "Curries", "MAIN_KITCHEN", 260.0, 12),
    ("Kadai Paneer", "VEG", "Curries", "MAIN_KITCHEN", 255.0, 12),
    ("Mutton Rogan Josh", "NON_VEG", "Curries", "MAIN_KITCHEN", 360.0, 18),
    ("Palak Paneer", "VEG", "Curries", "MAIN_KITCHEN", 245.0, 11),
    ("Malai Kofta", "VEG", "Curries", "MAIN_KITCHEN", 270.0, 13),

    # Dal & Rice (6)
    ("Dal Makhani", "VEG", "Dal & Rice", "MAIN_KITCHEN", 240.0, 10),
    ("Dal Tadka", "VEG", "Dal & Rice", "MAIN_KITCHEN", 195.0, 9),
    ("Jeera Basmati", "VEG", "Dal & Rice", "MAIN_KITCHEN", 160.0, 8),
    ("Subz Dum Biryani", "VEG", "Dal & Rice", "MAIN_KITCHEN", 270.0, 15),
    ("Hyderabadi Chicken Biryani", "NON_VEG", "Dal & Rice", "MAIN_KITCHEN", 330.0, 16),
    ("Kashmiri Pulao", "VEG", "Dal & Rice", "MAIN_KITCHEN", 230.0, 11),

    # Tandoor (4)
    ("Butter Garlic Naan", "VEG", "Tandoor", "TANDOOR", 85.0, 6),
    ("Lachha Paratha", "VEG", "Tandoor", "TANDOOR", 85.0, 6),
    ("Tandoori Roti", "VEG", "Tandoor", "TANDOOR", 55.0, 5),
    ("Cheese Chili Kulcha", "VEG", "Tandoor", "TANDOOR", 120.0, 7),

    # Drinks & Sweets (Shared across ALL, VEG, NON_VEG)
    ("Mango Lassi", "VEG", "BEVERAGES", "BAR", 140.0, 4),
    ("Masala Chaas", "VEG", "BEVERAGES", "BAR", 95.0, 3),
    ("Fresh Nimbu Soda", "VEG", "BEVERAGES", "BAR", 90.0, 3),
    ("Rose Faluda", "VEG", "BEVERAGES", "BAR", 165.0, 5),
    ("Kesar Badam Thandai", "VEG", "BEVERAGES", "BAR", 160.0, 4),
    ("Kulhad Masala Chai", "VEG", "BEVERAGES", "BAR", 80.0, 4),
    ("Kokum Cooler", "VEG", "BEVERAGES", "BAR", 110.0, 3),
    ("Classic Cold Coffee", "VEG", "BEVERAGES", "BAR", 150.0, 4),
    ("Matka Malai Kulfi", "VEG", "ICE_CREAM", "BAR", 140.0, 3),
    ("Kesar Pista Kulfi", "VEG", "ICE_CREAM", "BAR", 150.0, 3),
    ("Alphonso Mango Ice Cream", "VEG", "ICE_CREAM", "BAR", 160.0, 3),
    ("Tender Coconut Ice Cream", "VEG", "ICE_CREAM", "BAR", 165.0, 3),
    ("Gulab Jamun", "VEG", "DESSERTS", "MAIN_KITCHEN", 120.0, 5),
    ("Shahi Rasmalai", "VEG", "DESSERTS", "MAIN_KITCHEN", 150.0, 5),
    ("Sizzling Brownie (Eggless)", "VEG", "DESSERTS", "MAIN_KITCHEN", 210.0, 7),
    ("Gajar Ka Halwa", "VEG", "DESSERTS", "MAIN_KITCHEN", 170.0, 6),
]


DEFAULT_QR_CODES = {
    1: "TH-TBL01-A9K2",
    2: "TH-TBL02-B7M4",
    3: "TH-TBL03-C3X9",
    4: "TH-TBL04-D8P1",
    5: "TH-TBL05-E5R6",
    6: "TH-TBL06-P4M8",
}


def seed_database(db: Session):
    if db.query(DiningTable).count() == 0:
        for t_no in range(1, 7):
            pin = f"{random.randint(1000, 9999)}"
            if t_no == 4:
                pin = "4821"  # Convenient default for Table #4 testing
            db.add(
                DiningTable(
                    table_no=t_no,
                    qr_id=DEFAULT_QR_CODES[t_no],
                    active_session_token=str(uuid.uuid4()),
                    daily_pin=pin,
                    status="AVAILABLE",
                )
            )
        db.commit()
    else:
        # Auto-populate missing qr_id on existing DB rows
        for t in db.query(DiningTable).all():
            if not t.qr_id:
                t.qr_id = DEFAULT_QR_CODES.get(t.table_no, f"TH-TBL{t.table_no:02d}-{uuid.uuid4().hex[:4].upper()}")
        db.commit()

    staff_accounts = [
        ("waiter1", "waiter123", "WAITER", "Ravi Kumar"),
        ("waiter2", "waiter123", "WAITER", "Arjun Nair"),
        ("chef1", "kitchen123", "KITCHEN", "Chef Vikram"),
        ("cashier1", "billing123", "BILLING", "Ananya (Cashier)"),
        ("owner1", "owner123", "OWNER", "Arjun (Owner)"),
    ]
    for uname, pwd, role, full_name in staff_accounts:
        existing = db.query(StaffUser).filter(StaffUser.username == uname).first()
        if not existing:
            db.add(
                StaffUser(
                    username=uname,
                    password_hash=hash_password(pwd),
                    role=role,
                    full_name=full_name,
                    is_active=True,
                    is_on_shift=True,
                )
            )
        elif not str(existing.password_hash or "").startswith("$argon2"):
            existing.password_hash = hash_password(pwd)
    db.commit()

    # Balanced initial table-waiter assignment (Tables 1-3 -> waiter1, Tables 4-6 -> waiter2)
    w1 = db.query(StaffUser).filter(StaffUser.username == "waiter1").first()
    w2 = db.query(StaffUser).filter(StaffUser.username == "waiter2").first()
    if w1 or w2:
        for t in db.query(DiningTable).all():
            if not t.assigned_waiter_id:
                target_w = w1 if (t.table_no <= 3 and w1) else (w2 or w1)
                if target_w:
                    t.assigned_waiter_id = target_w.id
                    t.assigned_waiter_name = target_w.full_name
        db.commit()

    if db.query(MenuItem).count() == 0:
        for name, diet, cat, station, price, prep in SEED_MENU:
            db.add(
                MenuItem(
                    name=name,
                    diet_type=diet,
                    category=cat,
                    station=station,
                    price=price,
                    in_stock=True,
                    base_prep_mins=prep,
                )
            )
        db.commit()

    if not db.query(RestaurantSettings).filter(RestaurantSettings.id == 1).first():
        db.add(
            RestaurantSettings(
                id=1,
                lat=RESTAURANT_LAT,
                lng=RESTAURANT_LNG,
                radius_meters=GEOFENCE_RADIUS_METERS,
                max_accuracy_meters=MAX_GPS_ACCURACY_METERS,
                updated_by="system",
            )
        )
        db.commit()


def ensure_sqlite_columns(engine):
    """Idempotently add new columns to existing SQLite tables without dropping data."""
    migrations = [
        ("tables", "assigned_waiter_id", "INTEGER"),
        ("tables", "assigned_waiter_name", "TEXT"),
        ("staff_users", "is_on_shift", "BOOLEAN NOT NULL DEFAULT 1"),
        ("staff_users", "token_version", "INTEGER NOT NULL DEFAULT 1"),
        ("staff_users", "is_archived", "BOOLEAN NOT NULL DEFAULT 0"),
        ("staff_users", "previous_username", "TEXT"),
        ("staff_users", "updated_at", "TEXT"),
        ("order_batches", "assigned_waiter_id", "INTEGER"),
        ("order_batches", "assigned_waiter_name", "TEXT"),
        ("order_batches", "approval_status", "TEXT NOT NULL DEFAULT 'APPROVED'"),
        ("order_batches", "approved_by_waiter_id", "INTEGER"),
        ("order_batches", "approved_at", "TEXT"),
        ("order_batches", "rejection_reason", "TEXT"),
        ("order_batches", "estimated_prep_minutes", "INTEGER"),
        ("order_batches", "estimated_ready_at", "TEXT"),
        ("order_batches", "actual_ready_at", "TEXT"),
        ("order_batches", "preparing_started_at", "TEXT"),
        ("order_batches", "anomaly_score", "REAL NOT NULL DEFAULT 0.0"),
        ("order_batches", "anomaly_level", "TEXT NOT NULL DEFAULT 'LOW'"),
        ("order_batches", "anomaly_reasons_json", "TEXT NOT NULL DEFAULT '[]'"),
        ("order_batches", "needs_waiter_verification", "BOOLEAN NOT NULL DEFAULT 0"),
        ("order_batches", "diet_restrictions_json", "TEXT NOT NULL DEFAULT '[]'"),
        ("menu_items", "cost_price", "REAL"),
        ("menu_items", "spice_level", "TEXT NOT NULL DEFAULT 'MEDIUM'"),
        ("menu_items", "ingredients_json", "TEXT NOT NULL DEFAULT '[]'"),
        ("menu_items", "allergens_json", "TEXT NOT NULL DEFAULT '[]'"),
        ("menu_items", "is_jain_adaptable", "BOOLEAN NOT NULL DEFAULT 0"),
        ("menu_items", "description_i18n", "TEXT"),
        ("menu_items", "is_archived", "BOOLEAN NOT NULL DEFAULT 0"),
        ("menu_items", "sold_out_reason", "TEXT"),
        ("menu_items", "stock_updated_by_name", "TEXT"),
        ("menu_items", "stock_updated_by_role", "TEXT"),
        ("menu_items", "stock_updated_at", "TEXT"),
        ("menu_items", "image_url", "TEXT"),
        ("menu_items", "display_order", "INTEGER NOT NULL DEFAULT 0"),
        ("menu_items", "created_at", "TEXT"),
        ("menu_items", "updated_at", "TEXT"),
    ]
    with engine.begin() as conn:
        for table_name, col_name, col_def in migrations:
            cols = [row[1] for row in conn.exec_driver_sql(f"PRAGMA table_info({table_name})").fetchall()]
            if col_name not in cols:
                conn.exec_driver_sql(f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_def}")
