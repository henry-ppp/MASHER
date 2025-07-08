import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { eq } from 'drizzle-orm';

export async function GET() {
  const allEvents = await db.select().from(events);
  return NextResponse.json({ events: allEvents });
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  // Remove id if present (let DB generate)
  let { id, assignedTAs, ...eventData } = data;
  // Ensure assignedTAs is an array (or empty array)
  if (assignedTAs === undefined) assignedTAs = [];
  if (typeof assignedTAs === 'string') {
    try {
      assignedTAs = JSON.parse(assignedTAs);
    } catch {
      assignedTAs = [];
    }
  }
  if (!Array.isArray(assignedTAs)) assignedTAs = [];
  const inserted = await db.insert(events).values({ ...eventData, assignedTAs }).returning();
  return NextResponse.json(inserted[0], { status: 201 });
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  if (!data.id) return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
  let { assignedTAs, ...eventData } = data;
  if (assignedTAs === undefined) assignedTAs = [];
  if (typeof assignedTAs === 'string') {
    try {
      assignedTAs = JSON.parse(assignedTAs);
    } catch {
      assignedTAs = [];
    }
  }
  if (!Array.isArray(assignedTAs)) assignedTAs = [];
  const updated = await db.update(events).set({ ...eventData, assignedTAs }).where(eq(events.id, data.id)).returning();
  if (!updated[0]) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  return NextResponse.json(updated[0]);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: 'Missing event id' }, { status: 400 });
  await db.delete(events).where(eq(events.id, id));
  return NextResponse.json({ success: true });
} 