"use client"

import { useState, useEffect } from "react"
import { convertToCartesian } from "./useBalloonData"

interface TimelineEntry {
  hour: number
  data: [number, number, number][]
}

interface TimelineBalloon {
  position: [number, number, number]
  altitude: number
  elevation?: number
  status: 'online' | 'offline'
}

interface TimelineError {
  hour: number
  message: string
}

export function useBalloonTimeline(isActive: boolean) {
  const [timelineData, setTimelineData] = useState<TimelineEntry[]>([])
  const [currentHourIndex, setCurrentHourIndex] = useState<number>(0)
  const [isLoading, setIsLoading] = useState(false)
  const [errors, setErrors] = useState<TimelineError[]>([])

  const fetchTimelineData = async () => {
    setIsLoading(true)
    setErrors([])
    try {
      const response = await fetch('/api/balloons/timeline')
      if (!response.ok) {
        throw new Error('Failed to fetch timeline data')
      }
      const data = await response.json()
      if (Array.isArray(data) && data.length > 0) {
        setTimelineData(data)
        setCurrentHourIndex(0)
        
        // Check for missing hours and add them to errors
        const hours = new Set(data.map(d => d.hour))
        const missingHours = Array.from({ length: 24 }, (_, i) => i)
          .filter(hour => !hours.has(hour))
        
        if (missingHours.length > 0) {
          setErrors(missingHours.map(hour => ({
            hour,
            message: `No data available for ${hour}:00`
          })))
        }
      }
    } catch (error) {
      console.error('Error fetching timeline data:', error)
      setErrors([{ hour: -1, message: 'Failed to fetch timeline data' }])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isActive && timelineData.length === 0) {
      fetchTimelineData()
    }
  }, [isActive])

  const getCurrentBalloons = (): TimelineBalloon[] => {
    if (!timelineData.length || currentHourIndex >= timelineData.length) {
      return []
    }

    const currentHourData = timelineData[currentHourIndex].data
    return currentHourData.map(([lon, lat, alt]) => {
      const position = convertToCartesian(
        isNaN(lon) ? 0 : lon,
        isNaN(lat) ? 0 : lat
      )

      const status: 'online' | 'offline' = (isNaN(lon) || isNaN(lat) || isNaN(alt)) ? 'offline' : 'online'

      return {
        position,
        altitude: isNaN(alt) ? 0 : alt,
        elevation: undefined,
        status
      }
    }).filter(balloon => 
      !(isNaN(balloon.position[0]) && isNaN(balloon.position[1]) && isNaN(balloon.position[2]))
    )
  }

  const goToHour = (index: number) => {
    if (index >= 0 && index <= 24) {  // Changed to allow 24 hours
      setCurrentHourIndex(index)
    }
  }

  return {
    isLoading,
    errors,
    currentHourIndex,
    goToHour,
    totalHours: timelineData.length,
    balloons: getCurrentBalloons(),
    fetchTimelineData
  }
}