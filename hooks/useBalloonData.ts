"use client"

import { useState, useEffect } from "react"

interface Balloon {
  position: [number, number, number]
  altitude: number
  elevation?: number
  status: 'online' | 'offline'
}

// Cache storage in module scope so it persists between component remounts
const elevationCache = new Map<string, { elevation: number, timestamp: number }>()
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours

function isValidCoordinate(coord: number): boolean {
  return typeof coord === 'number' && !isNaN(coord) && isFinite(coord);
}

export function convertToCartesian(lon: number, lat: number, radius: number = 1.02): [number, number, number] {
  // Convert to radians, handle NaN by defaulting to 0
  const lonRad = (isNaN(lon) ? 0 : lon * Math.PI) / 180;
  const latRad = (isNaN(lat) ? 0 : lat * Math.PI) / 180;
  
  // Convert to Cartesian coordinates
  const x = radius * Math.cos(latRad) * Math.cos(lonRad);
  const y = radius * Math.sin(latRad);
  const z = -radius * Math.cos(latRad) * Math.sin(lonRad);
  
  return [x, y, z];
}

function getCacheKey(latitude: number, longitude: number): string {
  return `${latitude.toFixed(4)},${longitude.toFixed(4)}`
}

export function useBalloonData() {
  const [balloons, setBalloons] = useState<Balloon[]>([])
  const [isLoadingElevation, setIsLoadingElevation] = useState(false)

  // Check if we need to fetch elevation data or can use cache
  const shouldFetchElevation = (locations: { latitude: number, longitude: number }[]) => {
    return locations.some(loc => {
      const cacheKey = getCacheKey(loc.latitude, loc.longitude)
      const cached = elevationCache.get(cacheKey)
      return !cached || Date.now() - cached.timestamp >= CACHE_DURATION
    })
  }

  // Fetch elevation data for balloons
  const fetchElevationData = async (balloonsData: Balloon[]) => {
    const locations = balloonsData.map(balloon => ({
      latitude: Math.asin(balloon.position[1] / 1.02) * (180 / Math.PI),
      longitude: Math.atan2(-balloon.position[2], balloon.position[0]) * (180 / Math.PI)
    }))

    // Separate cached and uncached locations
    const uncachedLocations = locations.filter(loc => {
      const cacheKey = getCacheKey(loc.latitude, loc.longitude)
      const cached = elevationCache.get(cacheKey)
      return !cached || Date.now() - cached.timestamp >= CACHE_DURATION
    })

    // If we have uncached locations, fetch them
    if (uncachedLocations.length > 0) {
      setIsLoadingElevation(true)
      try {
        const response = await fetch('/api/elevation', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(uncachedLocations)
        })

        if (!response.ok) {
          throw new Error('Failed to fetch elevation data')
        }

        const elevationData = await response.json()
        
        // Update cache with new data
        elevationData.forEach((data: any) => {
          const cacheKey = getCacheKey(data.latitude, data.longitude)
          elevationCache.set(cacheKey, {
            elevation: Array.isArray(data.elevation) ? data.elevation[0] : data.elevation,
            timestamp: Date.now()
          })
        })
      } catch (error) {
        console.error('Error fetching elevation data:', error)
      } finally {
        setIsLoadingElevation(false)
      }
    }

    // Update balloons with both cached and newly fetched data
    setBalloons(prev => prev.map((balloon, index) => {
      const loc = locations[index]
      const cacheKey = getCacheKey(loc.latitude, loc.longitude)
      const cached = elevationCache.get(cacheKey)
      return {
        ...balloon,
        elevation: cached?.elevation
      }
    }))
  }

  // Fetch data once when component mounts
  useEffect(() => {
    const fetchBalloonData = async () => {
      try {
        const response = await fetch('/api/balloons')
        if (!response.ok) {
          throw new Error('Failed to fetch balloon data')
        }
        const data: [number, number, number][] = await response.json()
        
        // Transform the data, accepting NaN values
        const transformedData: Balloon[] = data.map(([lon, lat, alt]) => ({
          position: convertToCartesian(lon, lat),
          altitude: typeof alt === 'number' ? alt : 0,
          status: 'online'
        }));
        
        setBalloons(transformedData)
        await fetchElevationData(transformedData)
      } catch (error) {
        console.error('Error fetching balloon data:', error)
      }
    }
    fetchBalloonData()
  }, [])

  // debugging
  // useEffect(() => {
  //   console.log("Updated balloon data:", balloons);
  // }, [balloons]);

  return {
    balloons,
    isLoadingElevation,
    stats: {
      total: balloons.length,
      online: balloons.filter(b => b.status === 'online').length,
      offline: balloons.filter(b => b.status === 'offline').length
    }
  }
}

