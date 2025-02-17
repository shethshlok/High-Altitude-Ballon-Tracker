import { NextResponse } from 'next/server';

// Cache storage
let cache: {
  data: any;
  timestamp: number;
} | null = null;

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

// Helper function to sanitize the balloon data
function sanitizeBalloonData(data: any[]): [number, number, number][] {
  if (!Array.isArray(data)) return [];
  
  return data.map(item => {
    // Check if item is an array with 3 elements
    if (!Array.isArray(item) || item.length !== 3) {
      return [0, 0, 0];
    }
    
    // Convert each coordinate to number and handle NaN
    const [lon, lat, alt] = item.map(coord => {
      const num = Number(coord);
      return isNaN(num) ? 0 : num;
    });
    
    return [lon, lat, alt];
  });
}

export async function GET() {
  try {
    // Check if we have valid cached data
    if (cache && Date.now() - cache.timestamp < CACHE_DURATION) {
      console.log('Serving cached balloon data');
      return NextResponse.json(cache.data);
    }

    // Fetch fresh data if cache is invalid or expired
    console.log('Fetching fresh balloon data');
    const response = await fetch('https://a.windbornesystems.com/treasure/00.json');
    
    if (!response.ok) {
      throw new Error('Failed to fetch balloon data');
    }

    const text = await response.text();
    // Replace 'NaN' with '0' before parsing JSON
    const cleanedText = text.replace(/NaN/g, '-99');
    const rawData = JSON.parse(cleanedText);
    
    // Sanitize the data
    const sanitizedData = sanitizeBalloonData(rawData);
    
    // Update cache
    cache = {
      data: sanitizedData,
      timestamp: Date.now()
    };

    return NextResponse.json(sanitizedData);
  } catch (error) {
    console.error('Balloon API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch balloon data' },
      { status: 500 }
    );
  }
}