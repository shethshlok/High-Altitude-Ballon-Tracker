import { Button } from "@/components/ui/button"
import { useEffect } from "react"

interface BalloonInfoProps {
  balloon: {
    position: [number, number, number]
    altitude: number
    elevation?: number
  }
  onClose: () => void
}

export function BalloonInfo({ balloon, onClose }: BalloonInfoProps) {
  const formattedElevation = typeof balloon.elevation === 'number' 
    ? balloon.elevation.toFixed(2)
    : 'Loading...'

  const heightAboveGround = typeof balloon.elevation === 'number'
    ? (balloon.altitude - balloon.elevation).toFixed(2)
    : 'Calculating...'

  useEffect(() => {
    const timer = setTimeout(() => {
      onClose()
    }, 30000) // 30 seconds

    return () => clearTimeout(timer)
  }, [onClose])

  return (
    <div className="absolute bottom-4 left-4 p-6 rounded-lg backdrop-blur-md bg-white/10 text-white max-w-sm border border-white/20">
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-bold">Selected Balloon</h2>
        <Button variant="ghost" size="sm" onClick={onClose} className="text-white hover:text-black/80">
          ✕
        </Button>
      </div>
      <div className="space-y-2">
        <p>Latitude: {balloon.position[0].toFixed(2)}°</p>
        <p>Longitude: {balloon.position[1].toFixed(2)}°</p>
        <p>Altitude: {balloon.altitude.toFixed(2)} km</p>
        <p>Ground Elevation: {formattedElevation} km</p>
        <p>Height Above Ground: {heightAboveGround} km</p>
      </div>
    </div>
  )
}

