// Mock restaurant coordinates (Tikka Tikka Flagship, Indiranagar, Bengaluru)
export const RESTAURANT_COORDS = {
  lat: 13.927189,
  lng: 75.580430,
  name: 'Tikka House — SmartDine Flagship',
};

export const MAX_ALLOWED_DISTANCE_METERS = 150;
export const VALID_TABLE_PIN = '4821';

/**
 * Calculate distance between two lat/lng coordinates in meters using Haversine formula.
 */
export function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const R = 6371e3; // Earth radius in meters
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c);
}
