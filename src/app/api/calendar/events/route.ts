import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { eq } from 'drizzle-orm';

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

export async function GET() {
  const allEvents = await db.select().from(events);
  return NextResponse.json({ events: allEvents });
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    // Defensive: ensure start and end are valid ISO strings
    const start = toISOStringSafe(data.start, 'start');
    const end = toISOStringSafe(data.end, 'end');
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Defensive: ensure assignedTAs is an array (already handled above)
    // No need to reassign assignedTAs

    const inserted = await db.insert(events).values({ ...data, start, end, assignedTAs }).returning();
    return NextResponse.json(inserted[0], { status: 201 });
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Invalid input for event creation' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    if (!data.id) return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
    const start = toISOStringSafe(data.start, 'start');
    const end = toISOStringSafe(data.end, 'end');
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Defensive: ensure assignedTAs is an array (already handled above)
    // No need to reassign assignedTAs

    const updated = await db.update(events).set({ ...data, start, end, assignedTAs }).where(eq(events.id, data.id)).returning();
    if (!updated[0]) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    return NextResponse.json(updated[0]);
  } catch (err: any) {
    return new Response(
      JSON.stringify({ error: err.message || 'Invalid input for event update' }),
      { status: 400, headers: { 'Content-Type': 'application/json' } }
    );
  }
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
  await db.delete(events).where(eq(events.id, id));
  return NextResponse.json({ success: true });
} 