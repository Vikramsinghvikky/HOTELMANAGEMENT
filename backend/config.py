import os

RESTAURANT_LAT = float(os.getenv("RESTAURANT_LAT", "13.926911"))
RESTAURANT_LNG = float(os.getenv("RESTAURANT_LNG", "75.580395"))
GEOFENCE_RADIUS_METERS = float(os.getenv("GEOFENCE_RADIUS_METERS", "75"))
MAX_GPS_ACCURACY_METERS = float(os.getenv("MAX_GPS_ACCURACY_METERS", "200"))
DEV_BYPASS_GPS = os.getenv("DEV_BYPASS_GPS", "False").lower() in ("1", "true", "yes")
LOCAL_DEV_MODE = os.getenv("LOCAL_DEV_MODE", "True").lower() in ("1", "true", "yes")
VPN_CHECK_API_URL = os.getenv("VPN_CHECK_API_URL", "").strip()
VPN_CHECK_API_KEY = os.getenv("VPN_CHECK_API_KEY", "").strip()

JWT_SECRET_KEY = os.getenv("JWT_SECRET_KEY", "smartdine-tikka-house-dev-secret-key-2026")
JWT_ALGORITHM = "HS256"
JWT_EXPIRE_HOURS = int(os.getenv("JWT_EXPIRE_HOURS", "12"))
