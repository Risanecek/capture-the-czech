/**
 * Direction and bearing utilities
 * Calculates the angle/bearing from one position to another
 */

/**
 * Calculate bearing (angle) from one coordinate to another
 * @param {object} prev - {latitude, longitude}
 * @param {object} curr - {latitude, longitude}
 * @returns {number} Bearing in degrees (0-360, where 0 = North)
 */
export function calculateBearing(prev, curr) {
  const lat1 = toRad(prev.latitude)
  const lat2 = toRad(curr.latitude)
  const dLon = toRad(curr.longitude - prev.longitude)

  const y = Math.sin(dLon) * Math.cos(lat2)
  const x =
    Math.cos(lat1) * Math.sin(lat2) -
    Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon)

  const bearing = (Math.atan2(y, x) * 180) / Math.PI
  return (bearing + 360) % 360 // Normalize to 0-360
}

/**
 * Convert degrees to radians
 */
function toRad(deg) {
  return (deg * Math.PI) / 180
}

/**
 * Calculate distance between two coordinates (in meters)
 * Using Haversine formula
 */
export function calculateDistance(p1, p2) {
  const R = 6371000 // Earth radius in meters
  const lat1 = toRad(p1.latitude)
  const lat2 = toRad(p2.latitude)
  const dLat = toRad(p2.latitude - p1.latitude)
  const dLon = toRad(p2.longitude - p1.longitude)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) * Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}
