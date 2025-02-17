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

async function fetchElevationsForBatch(locations: Location[]) {
    // Build comma-separated coordinate lists
    const latitudes = locations.map(loc => loc.latitude.toString()).join(',');
    const longitudes = locations.map(loc => loc.longitude.toString()).join(',');
    
    const url = `https://api.open-meteo.com/v1/elevation?latitude=${latitudes}&longitude=${longitudes}`;
    const response = await fetch(url);
    
    if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
    }
    
    const data = await response.json();
    // Convert the elevation from meters to kilometers before returning
    return data.elevation.map((meters: number) => meters / 1000);
}

export async function POST(req: Request) {
    try {
        const locations: Location[] = await req.json();

        if (!Array.isArray(locations)) {
            return NextResponse.json({ error: "Invalid input. Expected array of locations" }, { status: 400 });
        }

        // Process locations in batches of 100 (API limit)
        const batchSize = 100;
        const results = [];

        for (let i = 0; i < locations.length; i += batchSize) {
            const batch = locations.slice(i, i + batchSize);
            
            // Check cache first
            const uncachedLocations = [];
            const batchResults = new Array(batch.length);
            
            batch.forEach((location, index) => {
                const cacheKey = getCacheKey(location.latitude, location.longitude);
                const cached = elevationCache.get(cacheKey);
                
                if (cached && Date.now() - cached.timestamp < CACHE_DURATION) {
                    batchResults[index] = {
                        ...location,
                        elevation: cached.data
                    };
                } else {
                    uncachedLocations.push({ location, index });
                }
            });
            
            // Fetch only uncached locations
            if (uncachedLocations.length > 0) {
                const elevations = await fetchElevationsForBatch(
                    uncachedLocations.map(({ location }) => location)
                );
                
                // Update cache and results
                uncachedLocations.forEach(({ location, index }, arrayIndex) => {
                    const elevation = elevations[arrayIndex];
                    const cacheKey = getCacheKey(location.latitude, location.longitude);
                    
                    elevationCache.set(cacheKey, {
                        data: elevation,
                        timestamp: Date.now()
                    });
                    
                    batchResults[index] = {
                        ...location,
                        elevation
                    };
                });
            }
            
            results.push(...batchResults);
            
            // Add a small delay between batches if needed
            if (i + batchSize < locations.length) {
                await new Promise(resolve => setTimeout(resolve, 1000));
            }
        }

        return NextResponse.json(results);
    } catch (error) {
        console.error("Error fetching elevations:", error);
        return NextResponse.json(
            { error: "Failed to fetch elevation data" },
            { status: 500 }
        );
    }
}