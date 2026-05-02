/**
 * Tiles storage utilities
 * Persists captured tiles to localStorage
 */

const STORAGE_KEY = 'ctc_tiles'

/**
 * Get all captured tiles from localStorage
 * Returns a Set for easy operations
 */
export function getCapturedTiles() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    return new Set(JSON.parse(stored))
  }
  return new Set()
}

/**
 * Save tiles to localStorage
 * @param {Set} tilesSet - Set of tile IDs
 */
export function saveTiles(tilesSet) {
  const tilesArray = Array.from(tilesSet)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tilesArray))
}

/**
 * Add a single tile to captured tiles
 */
export function addTile(tileId) {
  const tiles = getCapturedTiles()
  tiles.add(tileId)
  saveTiles(tiles)
  return tiles
}

/**
 * Get count of captured tiles
 */
export function getTileCount() {
  return getCapturedTiles().size
}

/**
 * Clear all tiles (for testing/reset)
 */
export function clearTiles() {
  localStorage.removeItem(STORAGE_KEY)
}
