"use client"

import { X } from "lucide-react"
import { useEffect } from "react"

interface BalloonInfoProps {
  balloon: {
    position: [number, number, number]
    altitude: number
    elevation?: number
    status: 'online' | 'offline'
  }
  onClose: () => void
  isTimelineMode?: boolean
  timeAgo?: number | null
}

export function BalloonInfo({ balloon, onClose, isTimelineMode, timeAgo = 0 }: BalloonInfoProps) {
  // Convert cartesian coordinates back to lat/lon
  const lat = Math.asin(balloon.position[1] / 1.02) * (180 / Math.PI)
  const lon = Math.atan2(-balloon.position[2], balloon.position[0]) * (180 / Math.PI)

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 30000) // 30 seconds

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="absolute bottom-8 left-8 bg-black/50 backdrop-blur-md text-white p-4 rounded-lg">
      <button
        onClick={onClose}
        className="absolute top-2 right-2 text-white/50 hover:text-white"
      >
        <X size={16} />
      </button>
      <h3 className="font-bold mb-2">Balloon Details</h3>
      <div className="space-y-1 text-sm">
        <p>Status: <span className={balloon.status === 'online' ? 'text-green-400' : 'text-gray-400'}>
          {balloon.status}
        </span></p>
        <p>Latitude: {lat.toFixed(4)}°</p>
        <p>Longitude: {lon.toFixed(4)}°</p>
        <p>Altitude: {balloon.altitude.toFixed(2)} km</p>
        {balloon.elevation !== undefined && (
          <p>Ground Elevation: {balloon.elevation.toFixed(2)} km</p>
        )}
        {isTimelineMode && (
          <p className="text-blue-300 flex items-center gap-2">
            Time: {timeAgo === null ? (
              <>
                Live <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"/>
              </>
            ) : (
              `${timeAgo} ${timeAgo === 1 ? 'hour' : 'hours'} ago`
            )}
          </p>
        )}
      </div>
    </div>
  )
}

