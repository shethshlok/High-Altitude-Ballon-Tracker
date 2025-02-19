import { NextResponse } from 'next/server';

async function fetchBalloonData(hour: number): Promise<any> {
  const paddedHour = hour.toString().padStart(2, '0');
  const url = `https://a.windbornesystems.com/treasure/${paddedHour}.json`;
  
  try {
    const response = await fetch(url, { cache: 'no-store' });
    
    if (!response.ok) {
      console.warn(`Non-200 response for hour ${hour}: ${response.status}`);
      return null;
    }
    
    const text = await response.text();
    
    // Try to clean the response if it contains NaN
    const cleanedText = text.replace(/NaN/g, '"NaN"')
                           .replace(/\s+/g, ' ')
                           .trim();
    
    try {
      return JSON.parse(cleanedText);
    } catch (parseError) {
      console.warn(`Error parsing JSON for hour ${hour}:`, parseError);
      // If the JSON is invalid, try to extract the coordinates
      const matches = cleanedText.match(/\[([-\d.]+|"NaN"),\s*([-\d.]+|"NaN"),\s*([-\d.]+|"NaN")\]/g);
      if (matches) {
        // Convert the matched strings to arrays of numbers
        return matches.map(match => {
          const [lon, lat, alt] = JSON.parse(match)
            .map((val: string | number) => 
              val === "NaN" ? NaN : 
              typeof val === "string" ? parseFloat(val) : val
            );
          return [lon, lat, alt];
        });
      }
      return null;
    }
  } catch (error) {
    console.warn(`Error fetching hour ${hour}:`, error);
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
        data: Array.isArray(data) ? data : []
      });
    }
  }

  // Return whatever data we have, even if some hours failed
  return NextResponse.json(timelineData);
}