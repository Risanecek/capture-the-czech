import React, { useState, useEffect, useRef } from 'react'
import L from 'leaflet'
import ControlPanel from './components/ControlPanel'
import { getCoordsToTileId, getTileIdToBounds, boundsToLeafletFormat } from './utils/tileUtils'
import {
  getCapturedTiles,
  addCapturedTile,
  getTileCount,
  getUserProfile,
  updateProfileField,
} from './utils/storage'

// Fix Leaflet marker icons for Vite
delete L.Icon.Default.prototype._getIconUrl
L.Icon.Default.mergeOptions({
  iconRetinaUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl:
    'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
})

export default function App() {
  // Refs for Leaflet objects
  const mapContainer = useRef(null)
  const map = useRef(null)
  const userMarker = useRef(null)
  const tilesLayerGroup = useRef(null)
  const tileRectangles = useRef(new Map()) // Store rendered tile rectangles

  // State
  const [profile, setProfile] = useState(null)
  const [userLocation, setUserLocation] = useState(null)
  const [tracking, setTracking] = useState(false)
  const [tileCount, setTileCount] = useState(0)
  const [locationStatus, setLocationStatus] = useState('Waiting for GPS...')
  const [locationError, setLocationError] = useState(null)
  const [hasCentered, setHasCentered] = useState(false)
  const [showControl, setShowControl] = useState(false)

  // Initialize profile from localStorage
  useEffect(() => {
    const savedProfile = getUserProfile()
    setProfile(savedProfile)
    setTileCount(getTileCount())
  }, [])

  // Initialize map
  useEffect(() => {
    if (!map.current && mapContainer.current) {
      // Create map centered on Prague
      map.current = L.map(mapContainer.current).setView([49.7427, 14.438], 17)

      // Add OpenStreetMap tiles
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '© OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map.current)

      // Create layer group for tiles
      tilesLayerGroup.current = L.layerGroup().addTo(map.current)

      // Load and render previously captured tiles
      const capturedTiles = getCapturedTiles()
      capturedTiles.forEach((tileId) => {
        renderTile(tileId, profile?.color || '#FF5722')
      })
    }
  }, [profile])

  // GPS tracking
  useEffect(() => {
    if (!navigator.geolocation) {
      setLocationStatus('GPS Not Supported ✗')
      setLocationError('Geolocation not supported in your browser')
      return
    }

    setLocationStatus('Requesting GPS access...')

    // Watch user position continuously
    const watchId = navigator.geolocation.watchPosition(
      (position) => {
        const { latitude, longitude } = position.coords
        const currentLocation = { latitude, longitude }

        // Update state
        setUserLocation(currentLocation)
        setLocationStatus('GPS aktivní ✓')
        setLocationError(null)

        // Update marker on map
        if (!userMarker.current) {
          // Create marker for first time
          userMarker.current = L.circleMarker([latitude, longitude], {
            radius: 8,
            fillColor: profile?.color || '#FF5722',
            color: 'white',
            weight: 2,
            opacity: 1,
            fillOpacity: 0.8,
          }).addTo(map.current)
        } else {
          // Update existing marker
          userMarker.current.setLatLng([latitude, longitude])
          userMarker.current.setStyle({
            fillColor: profile?.color || '#FF5722',
          })
        }

        // Center map on user only once
        if (!hasCentered) {
          map.current.setView([latitude, longitude], 17)
          setHasCentered(true)
        }

        // Capture tile if tracking is ON
        if (tracking && profile) {
          const tileId = getCoordsToTileId(latitude, longitude)
          const capturedTiles = getCapturedTiles()

          // Only capture if this is a new tile
          if (!capturedTiles.has(tileId)) {
            addCapturedTile(tileId)
            renderTile(tileId, profile.color)
            setTileCount(getTileCount())
          }
        }
      },
      (error) => {
        setLocationStatus('GPS Error ✗')
        setLocationError(error.message)
        console.error('Geolocation error:', error)
      },
      {
        enableHighAccuracy: true,
        timeout: 20000,
        maximumAge: 5000,
      }
    )

    // Cleanup
    return () => {
      navigator.geolocation.clearWatch(watchId)
    }
  }, [tracking, profile])

  /**
   * Render a tile on the map
   * @param {string} tileId - Tile ID (e.g., "381747_111061")
   * @param {string} color - Color to render tile with
   */
  function renderTile(tileId, color) {
    // Skip if already rendered
    if (tileRectangles.current.has(tileId)) return

    // Get bounds for this tile
    const bounds = getTileIdToBounds(tileId)
    const leafletBounds = boundsToLeafletFormat(bounds)

    // Create rectangle with semi-transparent fill
    const rectangle = L.rectangle(leafletBounds, {
      color: color,
      weight: 1,
      opacity: 0.7,
      fillOpacity: 0.3,
      fillColor: color,
    })

    // Add to map
    tilesLayerGroup.current.addLayer(rectangle)
    tileRectangles.current.set(tileId, rectangle)
  }

  /**
   * Handle tracking toggle
   */
  function handleToggleTracking() {
    setTracking(!tracking)
  }

  /**
   * Handle profile changes
   * Updates state and localStorage
   */
  function handleProfileChange(field, value) {
    // Save to localStorage
    const updatedProfile = updateProfileField(field, value)
    setProfile(updatedProfile)

    // If color changed, update marker and all tiles
    if (field === 'color') {
      // Remove and recreate marker with new color
      if (userMarker.current) {
        userMarker.current.remove()
        userMarker.current = null
      }

      // Re-render all tiles with new color
      tileRectangles.current.forEach((rect) => {
        rect.setStyle({ color: value, fillColor: value })
      })
    }
  }

  // Show loading while profile loads
  if (!profile) {
    return <div style={{ textAlign: 'center', paddingTop: '50px' }}>Loading...</div>
  }

  return (
    <div style={{ position: 'relative', width: '100%', height: '100vh' }}>
      {/* Map */}
      <div ref={mapContainer} id="map" style={{ width: '100%', height: '100%' }} />

      {/* Settings Button */}
      <button
        onClick={() => setShowControl(!showControl)}
        style={{
          position: 'fixed',
          top: 10,
          right: 10,
          width: 50,
          height: 50,
          borderRadius: '50%',
          border: 'none',
          background: 'white',
          fontSize: 24,
          cursor: 'pointer',
          boxShadow: '0 2px 8px rgba(0,0,0,0.2)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 999,
        }}
        title="Settings"
      >
        ⚙️
      </button>

      {/* Control Panel Modal */}
      {showControl && (
        <div
          style={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            background: 'white',
            borderTopLeftRadius: 16,
            borderTopRightRadius: 16,
            boxShadow: '0 -2px 12px rgba(0,0,0,0.15)',
            zIndex: 1000,
            maxHeight: '70vh',
            overflowY: 'auto',
            animation: 'slideUp 0.3s ease-out',
          }}
        >
          {/* Close indicator */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              padding: '12px',
              borderBottom: '1px solid #eee',
            }}
          >
            <div
              style={{
                width: 40,
                height: 4,
                background: '#ddd',
                borderRadius: 2,
              }}
            />
          </div>

          {/* Control Panel Content */}
          <div style={{ padding: '16px' }}>
            <ControlPanel
              profile={profile}
              tileCount={tileCount}
              tracking={tracking}
              onToggleTracking={handleToggleTracking}
              onProfileChange={handleProfileChange}
            />
          </div>

          {/* Backdrop */}
          <div
            onClick={() => setShowControl(false)}
            style={{
              position: 'fixed',
              inset: 0,
              background: 'rgba(0,0,0,0.3)',
              zIndex: -1,
            }}
          />
        </div>
      )}

      {/* Debug Status */}
      <div
        style={{
          position: 'absolute',
          top: 10,
          left: 10,
          background: 'white',
          padding: '10px',
          borderRadius: '4px',
          fontSize: '12px',
          maxWidth: '200px',
          boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        }}
      >
        <p style={{ margin: '0 0 5px 0' }}>
          <strong>Status:</strong>{' '}
          <span
            style={{
              color: locationStatus.includes('✓')
                ? '#4caf50'
                : locationStatus.includes('✗')
                  ? '#f44336'
                  : '#ff9800',
            }}
          >
            {locationStatus}
          </span>
        </p>
        {userLocation && (
          <>
            <p style={{ margin: '5px 0' }}>
              <strong>Lat:</strong> {userLocation.latitude.toFixed(6)}
            </p>
            <p style={{ margin: '5px 0' }}>
              <strong>Lon:</strong> {userLocation.longitude.toFixed(6)}
            </p>
          </>
        )}
        {locationError && (
          <p style={{ margin: '5px 0', color: '#f44336', fontSize: '11px' }}>
            {locationError}
          </p>
        )}
      </div>

      <style>{`
        @keyframes slideUp {
          from {
            transform: translateY(100%);
          }
          to {
            transform: translateY(0);
          }
        }
      `}</style>
    </div>
  )
}
