import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { and, eq } from 'drizzle-orm';
import { validate as validateUUID } from 'uuid';
import { sql } from 'drizzle-orm';

// Helper to safely convert to ISO string or throw error
function toISOStringSafe(val: any, fieldName: string): string {
  if (typeof val === 'string') {
    // Check if it's already a valid ISO string
    const d = new Date(val);
    if (!isNaN(d.getTime())) return d.toISOString();
    throw new Error(`Invalid date string for ${fieldName}`);
  }
  if (val instanceof Date && !isNaN(val.getTime())) {
    return val.toISOString();
  }
  throw new Error(`Invalid or missing date for ${fieldName}`);
}

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    const termId = url.searchParams.get('termId');
    const taId = url.searchParams.get('taId');
    
    console.log('GET /api/calendar/events - courseId:', courseId, 'termId:', termId, 'taId:', taId);
    
    let allEvents = [];
    if (courseId) {
      // Base query for course events
      let conditions = [eq(events.courseId, courseId)];
      
      // If taId is provided, filter by assigned TAs
      if (taId) {
        // Filter events where the assignedTAs array contains the taId
        conditions.push(sql`${events.assignedTAs}::text LIKE ${`%${taId}%`}`);
      }
      
      allEvents = await db.select().from(events).where(and(...conditions));
    } else if (termId) {
      // If termId is provided, we need to join with courses to filter by term
      // For now, we'll return all events since events don't have direct term association
      // In a real implementation, you might want to join events with courses and terms
      allEvents = await db.select().from(events);
    } else {
      // If no courseId or termId provided, return all events
      allEvents = await db.select().from(events);
    }
    
    console.log(`Found ${allEvents.length} events${courseId ? ` for courseId: ${courseId}` : ''}${termId ? ` for termId: ${termId}` : ''}${taId ? ` and taId: ${taId}` : ''}`);
    return NextResponse.json({ events: allEvents });
  } catch (error) {
    console.error('Error fetching events:', error);
    return NextResponse.json(
      { error: 'Failed to fetch events', events: [] },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    console.log('POST /api/calendar/events - received data:', data);
    
    // Validate required fields
    if (!data.title) {
      return NextResponse.json({ error: 'Title is required' }, { status: 400 });
    }
    if (!data.courseId) {
      return NextResponse.json({ error: 'Course ID is required' }, { status: 400 });
    }
    
    // Defensive: ensure start and end are valid ISO strings, then convert to Date objects for Drizzle
    const startISO = toISOStringSafe(data.start, 'start');
    const endISO = toISOStringSafe(data.end, 'end');
    const start = new Date(startISO);
    const end = new Date(endISO);
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Build insert object using Drizzle ORM
    const insertData = {
      title: data.title,
      start,
      end,
      description: data.description || null,
      type: data.type || null,
      location: data.location || null,
      assignedTAs: assignedTAs.length > 0 ? assignedTAs : null,
      status: data.status || null,
      instructor: data.instructor || null,
      createdBy: data.createdBy || null,
      notes: data.notes || null,
      courseId: data.courseId, // This was missing!
    };

    console.log("Inserting event with data:", insertData);
    
    // Use Drizzle ORM instead of raw SQL
    const result = await db.insert(events).values(insertData).returning();
    
    console.log("Event created successfully:", result[0]);
    return NextResponse.json(result[0], { status: 201 });
  } catch (err: any) {
    console.error('Error creating event:', err);
    return NextResponse.json(
      { error: err.message || 'Invalid input for event creation' },
      { status: 400 }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    console.log('PUT /api/calendar/events - received data:', data);
    
    if (!data.id) {
      return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
    }
    
    const startISO = toISOStringSafe(data.start, 'start');
    const endISO = toISOStringSafe(data.end, 'end');
    const start = new Date(startISO);
    const end = new Date(endISO);
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Build update object using Drizzle ORM
    const updateData = {
      title: data.title,
      start,
      end,
      description: data.description || null,
      type: data.type || null,
      location: data.location || null,
      assignedTAs: assignedTAs.length > 0 ? assignedTAs : null,
      status: data.status || null,
      instructor: data.instructor || null,
      createdBy: data.createdBy || null,
      notes: data.notes || null,
      courseId: data.courseId, // This was missing!
    };

    console.log("Updating event with data:", updateData);
    
    // Use Drizzle ORM instead of raw SQL
    const result = await db
      .update(events)
      .set(updateData)
      .where(eq(events.id, data.id))
      .returning();
    
    if (result.length === 0) {
      return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    }
    
    console.log("Event updated successfully:", result[0]);
    return NextResponse.json(result[0]);
  } catch (err: any) {
    console.error('Error updating event:', err);
    return NextResponse.json(
      { error: err.message || 'Invalid input for event update' },
      { status: 400 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    if (!id) {
      return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
    }
    
    console.log('DELETE /api/calendar/events - deleting event:', id);
    
    await db.delete(events).where(eq(events.id, id));
    
    console.log("Event deleted successfully");
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting event:', error);
    return NextResponse.json(
      { error: 'Failed to delete event' },
      { status: 500 }
    );
  }
} 