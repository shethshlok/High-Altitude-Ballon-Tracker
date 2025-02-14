import { NextResponse } from "next/server"

type Location = {
    latitude: number
    longitude: number
}

type CacheEntry = {
    data: any
    timestamp: number
}

// In-memory cache with 24-hour expiration
const CACHE_DURATION = 24 * 60 * 60 * 1000 // 24 hours in milliseconds
const elevationCache = new Map<string, CacheEntry>()

function getCacheKey(latitude: number, longitude: number): string {
    // Round to 4 decimal places for cache efficiency while maintaining accuracy
    return `${latitude.toFixed(4)},${longitude.toFixed(4)}`
}

async function getElevationWithCache(location: Location) {
    const cacheKey = getCacheKey(location.latitude, location.longitude)
    const cached = elevationCache.get(cacheKey)

    // Return cached data if it's still valid
    if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
        return {
            ...location,
            elevation: cached.data.elevation
        }
    }

    // Fetch new data if not cached or expired
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${location.latitude}&longitude=${location.longitude}`
    const response = await fetch(url)
    const data = await response.json()

    // Extract the first elevation value from the array
    const elevation = Array.isArray(data.elevation) ? data.elevation[0] : data.elevation

    // Update cache
    elevationCache.set(cacheKey, {
        data: { ...data, elevation },
        timestamp: Date.now()
    })

    return {
        ...location,
        elevation
    }
}

export async function POST(req: Request) {
    try {
        const locations: Location[] = await req.json()

        if (!Array.isArray(locations)) {
            return NextResponse.json({ error: "Invalid input. Expected array of locations" }, { status: 400 })
        }

        // Process locations in batches of 100 (Open-Meteo has rate limits)
        const batchSize = 100
        const results = []

        for (let i = 0; i < locations.length; i += batchSize) {
            const batch = locations.slice(i, i + batchSize)
            const promises = batch.map(location => getElevationWithCache(location))

            const batchResults = await Promise.all(promises)
            results.push(...batchResults)
            
            console.log(`Batch ${Math.floor(i / batchSize) + 1} completed. Processed ${batchResults.length} locations.`)

            // Add a small delay between batches only if we need to fetch new data
            if (i + batchSize < locations.length) {
                await new Promise(resolve => setTimeout(resolve, 1000))
            }
        }

        return NextResponse.json(results)
    } catch (error) {
        console.error("Error fetching elevations:", error)
        return NextResponse.json(
            { error: "Failed to fetch elevation data" },
            { status: 500 }
        )
    }
}