import { NextResponse } from 'next/server';
import mockData from '../mockData.json';

// define types for entries
type MockEntry = [number, number, number];
type TimelineEntry = { hour: number; data: MockEntry[] };

export async function GET() {
  const timelineData: TimelineEntry[] = [];
  // Use mockData and apply random jitter to simulate past 24 hours
  for (let hour = 0; hour < 24; hour++) {
    // apply larger random jitter for more variation
    const data: MockEntry[] = (mockData as MockEntry[]).map(([lat, lon, alt]) => [
      lat + (Math.random() - 0.5) * 2,   // random +/-1° lat
      lon + (Math.random() - 0.5) * 2,   // random +/-1° lon
      alt + (Math.random() - 0.5) * 10   // random +/-5 alt units
    ]);
    // shuffle the balloon entries
    data.sort(() => Math.random() - 0.5);
    timelineData.push({ hour, data });
  }
  return NextResponse.json(timelineData);
}