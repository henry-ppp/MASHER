import { NextResponse } from 'next/server';

// GET /api/calendar
export async function GET() {
  try {
    // TODO: Fetch events from database
    const events = [
      {
        id: 1,
        title: 'TA Office Hours',
        start: new Date(2024, 2, 20, 10, 0),
        end: new Date(2024, 2, 20, 11, 0),
      }
    ];
    
    return NextResponse.json({ events });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch events' },
      { status: 500 }
    );
  }
}

// POST /api/calendar
export async function POST(request: Request) {
  try {
    const body = await request.json();
    // TODO: Validate event data
    // TODO: Save event to database
    
    return NextResponse.json(
      { message: 'Event created successfully' },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to create event' },
      { status: 500 }
    );
  }
} 