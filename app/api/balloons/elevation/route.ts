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
        // Generate mock elevation for each location (0–10 km)
        const results = locations.map(loc => ({
            ...loc,
            elevation: parseFloat((Math.random() * 10).toFixed(3))
        }));
        return NextResponse.json(results);
    } catch (error) {
        console.error("Error generating mock elevations:", error);
        return NextResponse.json(
            { error: "Failed to generate elevation data" },
            { status: 500 }
        );
    }
}