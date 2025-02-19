import { NextResponse } from 'next/server';

async function fetchBalloonData(hour: number) {
  const paddedHour = hour.toString().padStart(2, '0');
  const url = `https://a.windbornesystems.com/treasure/${paddedHour}.json`;
  
  try {
    const response = await fetch(url);
    if (!response.ok) {
      throw new Error(`Failed to fetch data for hour ${hour}`);
    }
    return await response.json();
  } catch (error) {
    console.error(`Error fetching hour ${hour}:`, error);
    return null;
  }
}

export async function GET() {
  const timelineData = [];
  
  // Fetch last 24 hours of data
  for (let hour = 0; hour < 24; hour++) {
    const data = await fetchBalloonData(hour);
    if (data) {
      timelineData.push({
        hour,
        data
      });
    }
  }

  return NextResponse.json(timelineData);
}