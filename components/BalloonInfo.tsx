import { Button } from "@/components/ui/button"

export function BalloonInfo({ balloon, onClose }) {
  return (
    <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 p-6 rounded-lg backdrop-blur-md bg-white/10 text-white">
      <h2 className="text-xl font-bold mb-2">Balloon Info</h2>
      <p>Latitude: {balloon.position[0].toFixed(2)}</p>
      <p>Longitude: {balloon.position[1].toFixed(2)}</p>
      <p>Altitude: {balloon.altitude.toFixed(2)} m</p>
      <Button onClick={onClose} className="mt-2 bg-white/20 hover:bg-white/30">
        Close
      </Button>
    </div>
  )
}

