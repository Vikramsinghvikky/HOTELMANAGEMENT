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
    cost_price = Column(Float, nullable=True)
    spice_level = Column(String, default="MEDIUM", nullable=False)
    ingredients_json = Column(Text, default="[]", nullable=False)
    allergens_json = Column(Text, default="[]", nullable=False)
    is_jain_adaptable = Column(Boolean, default=False, nullable=False)
    description_i18n = Column(Text, nullable=True)
    is_archived = Column(Boolean, default=False, nullable=False)
    sold_out_reason = Column(String, nullable=True)
    stock_updated_by_name = Column(String, nullable=True)
    stock_updated_by_role = Column(String, nullable=True)
    stock_updated_at = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    display_order = Column(Integer, default=0, nullable=False)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)
    updated_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class StaffAuditLog(Base):
    __tablename__ = "staff_audit_logs"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    target_user_id = Column(Integer, index=True, nullable=False)
    action = Column(String, nullable=False)
    summary = Column(String, nullable=False)
    before_state_json = Column(Text, nullable=True)
    after_state_json = Column(Text, nullable=True)
    actor_user_id = Column(Integer, nullable=True)
    actor_name = Column(String, nullable=True)
    is_undone = Column(Boolean, default=False, nullable=False)
    undone_at = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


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
    estimated_prep_minutes = Column(Integer, nullable=True)
    estimated_ready_at = Column(String, nullable=True)
    actual_ready_at = Column(String, nullable=True)
    preparing_started_at = Column(String, nullable=True)
    anomaly_score = Column(Float, default=0.0, nullable=False)
    anomaly_level = Column(String, default="LOW", nullable=False)
    anomaly_reasons_json = Column(Text, default="[]", nullable=False)
    needs_waiter_verification = Column(Boolean, default=False, nullable=False)
    diet_restrictions_json = Column(Text, default="[]", nullable=False)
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
    token_version = Column(Integer, default=1, nullable=False)
    is_archived = Column(Boolean, default=False, nullable=False)
    previous_username = Column(String, nullable=True)
    updated_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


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


class IdempotencyKey(Base):
    __tablename__ = "idempotency_keys"

    key = Column(String, primary_key=True, index=True)
    scope = Column(String, index=True, nullable=False)
    request_hash = Column(String, nullable=False)
    status_code = Column(Integer, nullable=False)
    response_json = Column(Text, nullable=False)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class AIComboSuggestion(Base):
    __tablename__ = "ai_combo_suggestions"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, nullable=False)
    target_days = Column(String, default="Mon-Thu", nullable=False)
    items_json = Column(Text, nullable=False)
    normal_total = Column(Float, nullable=False)
    suggested_price = Column(Float, nullable=False)
    estimated_margin_pct = Column(Float, nullable=False)
    rationale = Column(Text, nullable=False)
    status = Column(String, default="PENDING", nullable=False)  # PENDING | APPROVED | DISMISSED
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)
    decided_at = Column(String, nullable=True)
    decided_by = Column(String, nullable=True)


class AIModelRun(Base):
    __tablename__ = "ai_model_runs"

    id = Column(Integer, primary_key=True, index=True)
    model_name = Column(String, nullable=False)
    row_count = Column(Integer, default=0, nullable=False)
    is_bootstrap = Column(Boolean, default=True, nullable=False)
    metrics_json = Column(Text, default="{}", nullable=False)
    trained_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class MenuAuditLog(Base):
    __tablename__ = "menu_audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    menu_item_id = Column(Integer, index=True, nullable=False)
    dish_name = Column(String, nullable=False)
    action = Column(String, nullable=False)  # CREATE | UPDATE | PRICE_CHANGE | STOCK_OUT | STOCK_IN | ARCHIVE | RESTORE
    old_value_json = Column(Text, nullable=True)
    new_value_json = Column(Text, nullable=True)
    reason = Column(String, nullable=True)
    actor_user_id = Column(Integer, nullable=True)
    actor_name = Column(String, nullable=True)
    actor_role = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class Combo(Base):
    __tablename__ = "combos"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String, nullable=False)
    description = Column(Text, default="", nullable=False)
    diet_type = Column(String, default="VEG", nullable=False)  # VEG | NON_VEG | MIXED
    items_json = Column(Text, nullable=False)  # [{menu_item_id, qty}]
    normal_total = Column(Float, nullable=False)
    combo_price = Column(Float, nullable=False)
    image_url = Column(String, nullable=True)
    target_days = Column(String, default="ALL_DAYS", nullable=False)
    valid_from = Column(String, nullable=True)
    valid_until = Column(String, nullable=True)
    is_active = Column(Boolean, default=True, nullable=False)
    is_archived = Column(Boolean, default=False, nullable=False)
    created_by = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)
    updated_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)


class StaffAuditLog(Base):
    __tablename__ = "staff_audit_logs"
    __table_args__ = {"extend_existing": True}

    id = Column(Integer, primary_key=True, index=True)
    target_user_id = Column(Integer, index=True, nullable=False)
    action = Column(String, nullable=False)
    summary = Column(String, nullable=False)
    before_state_json = Column(Text, nullable=True)
    after_state_json = Column(Text, nullable=True)
    actor_user_id = Column(Integer, nullable=True)
    actor_name = Column(String, nullable=True)
    is_undone = Column(Boolean, default=False, nullable=False)
    undone_at = Column(String, nullable=True)
    created_at = Column(String, default=lambda: datetime.now(timezone.utc).isoformat(), nullable=False)
