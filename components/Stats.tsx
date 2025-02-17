"use client"

import { useBalloonData } from "@/hooks/useBalloonData"
import { useState, useEffect } from "react"

export default function Stats({ className }: { className?: string }) {
  const { balloons } = useBalloonData()
  const [time, setTime] = useState(0)
  const [stats, setStats] = useState({ avgAltitude: 0, maxAltitude: 0, minAltitude: 0 })

  useEffect(() => {
    const altitudes = balloons.map((b) => b.altitude)
    setStats({
      avgAltitude: altitudes.reduce((a, b) => a + b, 0) / altitudes.length,
      maxAltitude: Math.max(...altitudes),
      minAltitude: Math.min(...altitudes),
    })
    setTime(Date.now())
  }, [balloons])

  return (
    <div className={`${className} p-6 rounded-lg backdrop-blur-md bg-white/10 text-white`}>
      <h2 className="text-2xl font-bold mb-4">Balloon Stats</h2>
      {time !== 0 && (
        <p className="text-sm text-gray-400 mb-2">
          Last updated: {new Date(time).toLocaleString()}
        </p>
      )}
      <ul className="space-y-2">
        <li>Average Altitude: {stats.avgAltitude.toFixed(2)} m</li>
        <li>Maximum Altitude: {stats.maxAltitude.toFixed(2)} Km</li>
        <li>Minimum Altitude: {stats.minAltitude.toFixed(2)} Km</li>
        <li>Total Balloons: {balloons.length}</li>
      </ul>
    </div>
  )
}

