import uuid
from datetime import datetime, timezone
from sqlalchemy import Column, Integer, String, Float, Boolean, Text
from database import Base


class DiningTable(Base):
    __tablename__ = "tables"

    id = Column(Integer, primary_key=True, index=True)
    table_no = Column(Integer, unique=True, index=True, nullable=False)
    qr_id = Column(String, unique=True, index=True, nullable=True)
    active_session_token = Column(String, default=lambda: str(uuid.uuid4()), nullable=False)
    daily_pin = Column(String(4), nullable=False)
    status = Column(String, default="AVAILABLE", nullable=False)  # AVAILABLE, OCCUPIED, BILL_REQUESTED, PAID
    assigned_waiter_id = Column(Integer, nullable=True)
    assigned_waiter_name = Column(String, nullable=True)


class MenuItem(Base):
    __tablename__ = "menu_items"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    diet_type = Column(String, nullable=False)  # VEG | NON_VEG
    category = Column(String, nullable=False)
    station = Column(String, nullable=False)  # BAR | TANDOOR | MAIN_KITCHEN
    price = Column(Float, nullable=False)
    in_stock = Column(Boolean, default=True, nullable=False)
    base_prep_mins = Column(Integer, default=10, nullable=False)


class OrderBatch(Base):
    __tablename__ = "order_batches"

    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String, index=True, nullable=False)
    table_no = Column(Integer, index=True, nullable=False)
    items_json = Column(Text, nullable=False)  # JSON list of {item_id, name, qty, member_name, price, station}
    status = Column(String, default="GRACE", nullable=False)  # GRACE, PREPARING, READY, SERVED, CANCELLED
    grace_ends_at = Column(String, nullable=False)  # ISO timestamp
    risk_score = Column(Float, default=0.0, nullable=False)
    is_flagged_prank = Column(Boolean, default=False, nullable=False)
    predicted_wait_mins = Column(Integer, default=12, nullable=False)
    assigned_waiter_id = Column(Integer, nullable=True)
    assigned_waiter_name = Column(String, nullable=True)
    approval_status = Column(String, default="PENDING_WAITER_APPROVAL", nullable=False)  # PENDING_WAITER_APPROVAL | APPROVED | REJECTED
    approved_by_waiter_id = Column(Integer, nullable=True)
    approved_at = Column(String, nullable=True)
    rejection_reason = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class Bill(Base):
    __tablename__ = "bills"

    id = Column(Integer, primary_key=True, index=True)
    session_token = Column(String, index=True, nullable=False)
    table_no = Column(Integer, index=True, nullable=False)
    subtotal = Column(Float, nullable=False)
    gst_5_percent = Column(Float, nullable=False)
    grand_total = Column(Float, nullable=False)
    payment_method = Column(String, nullable=True)  # UPI | CASH | CARD
    webhook_verified = Column(Boolean, default=False, nullable=False)
    paid_at = Column(String, nullable=True)


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    table_no = Column(Integer, index=True, nullable=False)
    rating = Column(Integer, nullable=False)
    tags_json = Column(Text, default="[]", nullable=False)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class StaffUser(Base):
    __tablename__ = "staff_users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False)  # WAITER | KITCHEN | BILLING | OWNER
    full_name = Column(String, nullable=False)
    is_active = Column(Boolean, default=True, nullable=False)
    is_on_shift = Column(Boolean, default=True, nullable=False)


class SecurityEvent(Base):
    __tablename__ = "security_events"

    id = Column(Integer, primary_key=True, index=True)
    table_no = Column(Integer, nullable=True)
    endpoint = Column(String, nullable=False)
    error_code = Column(String, nullable=False)
    reason = Column(String, nullable=False)
    masked_ip = Column(String, nullable=False)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class RestaurantSettings(Base):
    __tablename__ = "restaurant_settings"

    id = Column(Integer, primary_key=True, index=True)
    lat = Column(Float, nullable=False)
    lng = Column(Float, nullable=False)
    radius_meters = Column(Float, default=75.0, nullable=False)
    max_accuracy_meters = Column(Float, default=150.0, nullable=False)
    updated_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)
    updated_by = Column(String, nullable=True)
