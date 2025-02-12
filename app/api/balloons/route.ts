import { NextResponse } from 'next/server';

// Cache storage
let cache: {
  data: any;
  timestamp: number;
} | null = null;

const CACHE_DURATION = 60 * 60 * 1000; // 1 hour in milliseconds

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

    const data = await response.json();
    
    // Update cache
    cache = {
      data,
      timestamp: Date.now()
    };

    return NextResponse.json(data);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch balloon data' },
      { status: 500 }
    );
  }
}