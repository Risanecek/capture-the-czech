/**
 * Storage utilities
 * Manages persisting data to localStorage
 */

const TILES_STORAGE_KEY = 'ctc_captured_tiles'
const PROFILE_STORAGE_KEY = 'ctc_user_profile'

// ===== TILES STORAGE =====

/**
 * Get all captured tiles from localStorage
 * @returns {Set<string>} Set of tile IDs
 */
export function getCapturedTiles() {
  const stored = localStorage.getItem(TILES_STORAGE_KEY)
  if (stored) {
    return new Set(JSON.parse(stored))
  }
  return new Set()
}

/**
 * Save tiles to localStorage
 * @param {Set<string>} tilesSet - Set of tile IDs to save
 */
export function saveTiles(tilesSet) {
  const tilesArray = Array.from(tilesSet)
  localStorage.setItem(TILES_STORAGE_KEY, JSON.stringify(tilesArray))
}

/**
 * Add a single tile to captured tiles
 * @param {string} tileId - Tile ID to add
 * @returns {Set<string>} Updated set of tiles
 */
export function addCapturedTile(tileId) {
  const tiles = getCapturedTiles()
  tiles.add(tileId)
  saveTiles(tiles)
  return tiles
}

/**
 * Get count of captured tiles
 * @returns {number} Number of captured tiles
 */
export function getTileCount() {
  return getCapturedTiles().size
}

/**
 * Clear all captured tiles
 */
export function clearAllTiles() {
  localStorage.removeItem(TILES_STORAGE_KEY)
}

// ===== PROFILE STORAGE =====

const DEFAULT_PROFILE = {
  name: 'Vaše jméno',
  avatar: '🫵',
  color: '#FFe600', // Deep orange
}

/**
 * Get user profile from localStorage
 * @returns {object} Profile object with name, avatar, color
 */
export function getUserProfile() {
  const stored = localStorage.getItem(PROFILE_STORAGE_KEY)
  if (stored) {
    return JSON.parse(stored)
  }
  return DEFAULT_PROFILE
}

/**
 * Save user profile to localStorage
 * @param {object} profile - Profile object
 */
export function saveUserProfile(profile) {
  localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profile))
}

/**
 * Update a specific profile field
 * @param {string} field - Field name ('name', 'avatar', 'color')
 * @param {any} value - New value
 * @returns {object} Updated profile
 */
export function updateProfileField(field, value) {
  const profile = getUserProfile()
  profile[field] = value
  saveUserProfile(profile)
  return profile
}
