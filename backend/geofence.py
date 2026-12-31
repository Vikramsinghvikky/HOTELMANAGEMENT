import math
from config import (
    RESTAURANT_LAT,
    RESTAURANT_LNG,
    GEOFENCE_RADIUS_METERS,
    MAX_GPS_ACCURACY_METERS,
)


def haversine_meters(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371000.0
    phi1, phi2 = math.radians(lat1), math.radians(lat2)
    dphi = math.radians(lat2 - lat1)
    dlambda = math.radians(lon2 - lon1)
    a = math.sin(dphi / 2) ** 2 + math.cos(phi1) * math.cos(phi2) * math.sin(dlambda / 2) ** 2
    return 2 * r * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def get_active_hotel_location(db) -> dict:
    from models import RestaurantSettings

    row = db.query(RestaurantSettings).filter(RestaurantSettings.id == 1).first()
    if row:
        return {
            "lat": row.lat,
            "lng": row.lng,
            "radius_meters": row.radius_meters,
            "max_accuracy_meters": row.max_accuracy_meters,
        }
    return {
        "lat": RESTAURANT_LAT,
        "lng": RESTAURANT_LNG,
        "radius_meters": GEOFENCE_RADIUS_METERS,
        "max_accuracy_meters": MAX_GPS_ACCURACY_METERS,
    }


def check_geofence(
    lat: float,
    lng: float,
    accuracy_meters: float | None = None,
    hotel_loc: dict | None = None,
) -> tuple[bool, float]:
    h_lat = hotel_loc["lat"] if hotel_loc else RESTAURANT_LAT
    h_lng = hotel_loc["lng"] if hotel_loc else RESTAURANT_LNG
    radius = hotel_loc["radius_meters"] if hotel_loc else GEOFENCE_RADIUS_METERS
    dist = round(haversine_meters(lat, lng, h_lat, h_lng), 2)
    buffer_m = min(float(accuracy_meters), 25.0) if accuracy_meters and accuracy_meters > 0 else 0.0
    effective_dist = max(0.0, round(dist - buffer_m, 2))
    return effective_dist <= radius, dist


def check_geofence_detailed(
    lat: float,
    lng: float,
    accuracy_meters: float | None = None,
    hotel_loc: dict | None = None,
) -> dict:
    h_lat = hotel_loc["lat"] if hotel_loc else RESTAURANT_LAT
    h_lng = hotel_loc["lng"] if hotel_loc else RESTAURANT_LNG
    radius = hotel_loc["radius_meters"] if hotel_loc else GEOFENCE_RADIUS_METERS
    max_acc = hotel_loc["max_accuracy_meters"] if hotel_loc else MAX_GPS_ACCURACY_METERS

    dist = round(haversine_meters(lat, lng, h_lat, h_lng), 2)
    acc = round(float(accuracy_meters), 2) if accuracy_meters is not None else None
    buffer_m = min(acc, 25.0) if acc and acc > 0 else 0.0
    effective_dist = max(0.0, round(dist - buffer_m, 2))
    if acc is not None and acc > max_acc:
        return {
            "is_inside": False,
            "weak_signal": True,
            "distance_meters": dist,
            "raw_distance_meters": dist,
            "effective_distance_meters": effective_dist,
            "accuracy_meters": acc,
            "message": (
                f"GPS signal is too weak (accuracy ~{int(acc)}m). "
                "Step closer to a window or turn on High Accuracy GPS."
            ),
        }
    return {
        "is_inside": effective_dist <= radius,
        "weak_signal": False,
        "distance_meters": dist,
        "raw_distance_meters": dist,
        "effective_distance_meters": effective_dist,
        "accuracy_meters": acc,
        "message": None,
    }
