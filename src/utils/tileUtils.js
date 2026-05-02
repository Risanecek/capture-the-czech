/**
 * Tile conversion utilities
 * Converts GPS coordinates (latitude, longitude) into grid tile IDs
 * Each tile is approximately 15m x 15m
 */

// One degree of latitude is approximately 111 km
// One degree of longitude varies by latitude but ~111 km at equator
// For ~15m tiles: 15m / 111km = 0.00013 degrees
const TILE_SIZE_DEGREES = 0.00013

/**
 * Convert GPS coordinates to tile ID
 * @param {number} lat - Latitude
 * @param {number} lon - Longitude
 * @returns {string} Tile ID in format "x_y"
 *
 * Example: getCoordsToTileId(49.7427, 14.438) => "381747_111061"
 */
export function getCoordsToTileId(lat, lon) {
  const tileX = Math.floor(lat / TILE_SIZE_DEGREES)
  const tileY = Math.floor(lon / TILE_SIZE_DEGREES)
  return `${tileX}_${tileY}`
}

/**
 * Get the bounding box (bounds) for a tile ID
 * Used to render the tile on the map
 * @param {string} tileId - Tile ID in format "x_y"
 * @returns {object} {north, south, east, west} in degrees
 *
 * Example: getTileIdToBounds("381747_111061") =>
 *   { north: 49.743..., south: 49.742..., east: 14.439..., west: 14.438... }
 */
export function getTileIdToBounds(tileId) {
  const [tileX, tileY] = tileId.split('_').map(Number)

  return {
    south: tileX * TILE_SIZE_DEGREES,
    north: (tileX + 1) * TILE_SIZE_DEGREES,
    west: tileY * TILE_SIZE_DEGREES,
    east: (tileY + 1) * TILE_SIZE_DEGREES,
  }
}

/**
 * Convert bounds object to Leaflet rectangle format
 * Leaflet expects: [[south, west], [north, east]]
 * @param {object} bounds - {south, north, west, east}
 * @returns {array} [[south, west], [north, east]]
 */
export function boundsToLeafletFormat(bounds) {
  return [
    [bounds.south, bounds.west],
    [bounds.north, bounds.east],
  ]
}
