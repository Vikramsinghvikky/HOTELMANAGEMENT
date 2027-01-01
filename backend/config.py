import logging
import os

logger = logging.getLogger("smartdine.config")

ENVIRONMENT = os.getenv("ENVIRONMENT", "development").lower()
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO" if ENVIRONMENT == "production" else "DEBUG").upper()
ENABLE_API_DOCS = os.getenv("ENABLE_API_DOCS", "false" if ENVIRONMENT == "production" else "true").lower() in ("1", "true", "yes")
RESTAURANT_LAT = float(os.getenv("RESTAURANT_LAT", "13.926911"))
RESTAURANT_LNG = float(os.getenv("RESTAURANT_LNG", "75.580395"))
GEOFENCE_RADIUS_METERS = float(os.getenv("GEOFENCE_RADIUS_METERS", "75"))
MAX_GPS_ACCURACY_METERS = float(os.getenv("MAX_GPS_ACCURACY_METERS", "150"))
DEV_BYPASS_GPS = os.getenv("DEV_BYPASS_GPS", "False").lower() in ("1", "true", "yes")
LOCAL_DEV_MODE = os.getenv("LOCAL_DEV_MODE", "True").lower() in ("1", "true", "yes")

VPN_CHECK_API_URL = os.getenv("VPN_CHECK_API_URL", "").strip()
VPN_CHECK_API_KEY = os.getenv("VPN_CHECK_API_KEY", "").strip()

LLM_PROVIDER = os.getenv("LLM_PROVIDER", "groq").strip().lower()
LLM_API_KEY = os.getenv("LLM_API_KEY", "").strip()
LLM_MODEL = os.getenv("LLM_MODEL", "openai/gpt-oss-20b").strip()
AI_MIN_REAL_ORDERS_FOR_RETRAIN = int(os.getenv("AI_MIN_REAL_ORDERS_FOR_RETRAIN", "30"))
ANOMALY_REVIEW_THRESHOLD = float(os.getenv("ANOMALY_REVIEW_THRESHOLD", "55"))

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./smartdine.db")
REDIS_URL = os.getenv("REDIS_URL", "").strip()

BACKUP_DIR = os.getenv("BACKUP_DIR", "./backups")
BACKUP_INTERVAL_HOURS = int(os.getenv("BACKUP_INTERVAL_HOURS", "24"))

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "smartdine-tikka-house-dev-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "12"))

CORS_ORIGINS = [
    o.strip()
    for o in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174,http://127.0.0.1:5174,http://localhost:5175,http://127.0.0.1:5175",
    ).split(",")
    if o.strip()
]

if ENVIRONMENT == "production" and DEV_BYPASS_GPS:
    raise RuntimeError("FATAL: DEV_BYPASS_GPS=True is forbidden when ENVIRONMENT=production")

if ENVIRONMENT == "production" and JWT_SECRET_KEY == "smartdine-tikka-house-dev-secret-key-2026":
    logger.warning(
        "SECURITY WARNING: Using default JWT_SECRET_KEY in production! "
        "Generate a strong key with: python -c \"import secrets; print(secrets.token_hex(32))\""
    )
