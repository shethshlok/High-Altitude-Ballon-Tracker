"use client"

import { useState, useEffect } from "react"

interface BalloonData {
  longitude: number
  latitude: number
  altitude: number
}

interface Balloon {
  position: [number, number, number]
  altitude: number
  status: 'online' | 'offline'  // Add status to track balloon state
}

interface HistoryEntry {
  time: string
  altitudes: number[]
}

function isValidCoordinate(coord: number): boolean {
  return typeof coord === 'number' && !isNaN(coord) && isFinite(coord);
}

function convertToCartesian(lon: number, lat: number, radius: number = 1.02): [number, number, number] {
  // Return null position for invalid coordinates
  if (!isValidCoordinate(lon) || !isValidCoordinate(lat)) {
    return [0, 0, 0]; // Default position for offline balloons
  }

  // Convert to radians
  const lonRad = (lon * Math.PI) / 180;
  const latRad = (lat * Math.PI) / 180;
  
  // Convert to Cartesian coordinates
  const x = radius * Math.cos(latRad) * Math.cos(lonRad);
  const y = radius * Math.sin(latRad);
  const z = -radius * Math.cos(latRad) * Math.sin(lonRad);
  
  return [x, y, z];
}

export function useBalloonData() {
  const [balloons, setBalloons] = useState<Balloon[]>([])
  const [history, setHistory] = useState<HistoryEntry[]>([])

  // Fetch data once when component mounts
  useEffect(() => {
    const fetchBalloonData = async () => {
      try {
        const response = await fetch('/api/balloons')
        if (!response.ok) {
          throw new Error('Failed to fetch balloon data')
        }
        const data: [number, number, number][] = await response.json()

        // Transform the data to match our expected format
        const transformedData: Balloon[] = data.map(([lon, lat, alt]) => {
          const isValid = isValidCoordinate(lon) && isValidCoordinate(lat) && isValidCoordinate(alt);
          
          return {
            position: convertToCartesian(lon, lat),
            altitude: isValid ? alt * 40000 : 0, // Set altitude to 0 for invalid data
            status: isValid ? 'online' : 'offline'
          };
        });

        setBalloons(transformedData)
      } catch (error) {
        console.error('Error fetching balloon data:', error)
      }
    }

    fetchBalloonData()
  }, [])

  // Update history based on current balloon data
  useEffect(() => {
    const historyInterval = setInterval(() => {
      setHistory((prevHistory) => {
        const newEntry: HistoryEntry = {
          time: new Date().toISOString(),
          altitudes: balloons
            .filter(balloon => balloon.status === 'online')
            .map((balloon) => balloon.altitude),
        }
        return [...prevHistory.slice(-60), newEntry] // Keep last 60 entries
      })
    }, 1000)

    return () => {
      clearInterval(historyInterval)
    }
  }, [balloons])

  return { 
    balloons,
    history,
    stats: {
      total: balloons.length,
      online: balloons.filter(b => b.status === 'online').length,
      offline: balloons.filter(b => b.status === 'offline').length
    }
  }
}

