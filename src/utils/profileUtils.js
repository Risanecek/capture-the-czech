/**
 * User profile utilities
 * Manages user data in localStorage
 */

const STORAGE_KEY = 'ctc_profile'

const DEFAULT_PROFILE = {
  name: 'Vaše jméno',
  avatar: '🫵',
  color: '#ffe600', // Deep orange
}

/**
 * Get user profile from localStorage
 */
export function getProfile() {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored) {
    return JSON.parse(stored)
  }
  return DEFAULT_PROFILE
}

/**
 * Save user profile to localStorage
 */
export function saveProfile(profile) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profile))
}

/**
 * Update specific profile field
 */
export function updateProfile(field, value) {
  const profile = getProfile()
  profile[field] = value
  saveProfile(profile)
  return profile
}
