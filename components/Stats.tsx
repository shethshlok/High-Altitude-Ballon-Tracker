"use client"

import { useBalloonData } from "@/hooks/useBalloonData"
import { useState, useEffect } from "react"

export default function Stats({ className }: { className?: string }) {
  const { balloons } = useBalloonData()
  const [stats, setStats] = useState({ avgAltitude: 0, maxAltitude: 0, minAltitude: 0 })

  useEffect(() => {
    const altitudes = balloons.map((b) => b.altitude)
    setStats({
      avgAltitude: altitudes.reduce((a, b) => a + b, 0) / altitudes.length,
      maxAltitude: Math.max(...altitudes),
      minAltitude: Math.min(...altitudes),
    })
  }, [balloons])

  return (
    <div className={`${className} p-6 rounded-lg backdrop-blur-md bg-white/10 text-white`}>
      <h2 className="text-2xl font-bold mb-4">Balloon Stats</h2>
      <ul className="space-y-2">
        <li>Average Altitude: {stats.avgAltitude.toFixed(2)} m</li>
        <li>Max Altitude: {stats.maxAltitude.toFixed(2)} m</li>
        <li>Min Altitude: {stats.minAltitude.toFixed(2)} m</li>
        <li>Total Balloons: {balloons.length}</li>
      </ul>
    </div>
  )
}

