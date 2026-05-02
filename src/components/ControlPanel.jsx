import React, { useState } from 'react'

// Available emoji avatars
const EMOJI_OPTIONS = ['😀', '😎', '🐱', '🐒', '🦥', '👻', '🎮', '🐢', '🦁', '⚡', '🧐', '😍', '🤑', '🧙🏻‍♂️', '🧙🏻‍♂️', '🧚🏻‍♀️', '🧑🏻‍🎓', '🥷🏻',]

// Predefined territory colors
const COLOR_OPTIONS = [
  '#ffe600', // default
  '#2196F3', // Blue
  '#4CAF50', // Green
  '#9C27B0', // Purple
  '#FF1744', // Red
  '#FFEB3B', // Yellow
  '#00BCD4', // Cyan
  '#FF9800', // Orange
]

/**
 * Control Panel Component
 * User profile editor and tracking controls
 *
 * Props:
 *   profile: {name, avatar, color}
 *   tileCount: number of captured tiles
 *   tracking: boolean showing current tracking state
 *   onToggleTracking: function to toggle tracking
 *   onProfileChange: function(field, value) called when profile is edited
 */
export default function ControlPanel({
  profile,
  tileCount,
  tracking,
  onToggleTracking,
  onProfileChange,
}) {
  // Local UI state
  const [isEditing, setIsEditing] = useState(false)
  const [editName, setEditName] = useState(profile?.name || 'Player')
  const [showEmojiPicker, setShowEmojiPicker] = useState(false)
  const [showColorPicker, setShowColorPicker] = useState(false)

  if (!profile) return null

  /**
   * Handle name save
   */
  function handleSaveName() {
    const trimmed = editName.trim()
    if (trimmed) {
      onProfileChange('name', trimmed)
      setIsEditing(false)
    }
  }

  /**
   * Handle emoji selection
   */
  function handleEmojiSelect(emoji) {
    onProfileChange('avatar', emoji)
    setShowEmojiPicker(false)
  }

  /**
   * Handle color selection
   */
  function handleColorSelect(color) {
    onProfileChange('color', color)
    setShowColorPicker(false)
  }

  return (
    <div className="control-panel">
      {/* ===== PROFILE SECTION ===== */}
      <div className="profile-section">
        {/* Avatar Button */}
        <button
          className="avatar-pick-btn"
          onClick={() => setShowEmojiPicker(!showEmojiPicker)}
          title="Změnit obrázek"
        >
          {profile.avatar}
        </button>

        {/* Name Editor */}
        <div className="name-editor">
          {isEditing ? (
            <div className="name-edit-form">
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="Vaše jméno"
                autoFocus
                onKeyPress={(e) => e.key === 'Enter' && handleSaveName()}
              />
              <button className="save-name-btn" onClick={handleSaveName}>
                ✓
              </button>
            </div>
          ) : (
            <button
              className="name-display-btn"
              onClick={() => {
                setEditName(profile.name)
                setIsEditing(true)
              }}
              title="Upravit jméno"
            >
              {profile.name}
            </button>
          )}
        </div>

        {/* Tiles Counter */}
        <div className="tiles-counter">
          Počet kusů mapu: {tileCount}
        </div>
      </div>

      {/* ===== EMOJI PICKER ===== */}
      {showEmojiPicker && (
        <div className="emoji-picker">
          {EMOJI_OPTIONS.map((emoji) => (
            <button
              key={emoji}
              className={`emoji-option ${profile.avatar === emoji ? 'active' : ''}`}
              onClick={() => handleEmojiSelect(emoji)}
              title={`Select ${emoji}`}
            >
              {emoji}
            </button>
          ))}
        </div>
      )}

      {/* ===== COLOR PICKER SECTION ===== */}
      <div className="color-picker-section">
        <button
          className="color-pick-btn"
          style={{ backgroundColor: profile.color }}
          onClick={() => setShowColorPicker(!showColorPicker)}
          title="Change territory color"
        >
          {showColorPicker ? '▼' : '▲'}
        </button>

        {showColorPicker && (
          <div className="color-picker">
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color}
                className={`color-option ${profile.color === color ? 'active' : ''}`}
                style={{ backgroundColor: color }}
                onClick={() => handleColorSelect(color)}
                title={color}
              />
            ))}
          </div>
        )}
      </div>

      {/* ===== MAIN ACTION BUTTON ===== */}
      <button
        className={`start-tracking-btn ${tracking ? 'active' : ''}`}
        onClick={onToggleTracking}
      >
        {tracking ? '⏹ Ukončit sběr území' : '▶ Spustit okupaci :D'}
      </button>
    </div>
  )
}
