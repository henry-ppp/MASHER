import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { and, eq } from 'drizzle-orm';
import { validate as validateUUID } from 'uuid';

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
  const url = new URL(req.url);
  const courseId = url.searchParams.get('courseId');
  let allEvents = [];
  if (courseId) {
    allEvents = await db.select().from(events).where(eq(events.courseId, courseId));
  } else {
    allEvents = [];
  }
  return NextResponse.json({ events: allEvents });
}

export async function POST(req: NextRequest) {
  try {
    const data = await req.json();
    // Defensive: ensure start and end are valid ISO strings, then convert to Date objects for Drizzle
    const startISO = toISOStringSafe(data.start, 'start');
    const endISO = toISOStringSafe(data.end, 'end');
    const start = new Date(startISO);
    const end = new Date(endISO);
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Build insert object with only valid fields, always omit id
    const { id, ...rest } = data;
    const insertData: any = {
      title: data.title,
      start,
      end,
      description: data.description,
      type: data.type,
      location: data.location,
      assignedTAs,
      status: data.status,
      instructor: data.instructor,
      createdBy: data.createdBy,
      notes: data.notes,
    };
    // Never include id

    if ('id' in insertData) {
      delete insertData.id;
    }
    console.log("insertData keys:", Object.keys(insertData));

    console.log("insertData being sent to DB:", insertData);
    const result = await db.execute(
      `INSERT INTO events (title, start, "end", description, type, location, assigned_tas, status, instructor, created_by, notes)
       VALUES (
         '${data.title}',
         '${start.toISOString()}',
         '${end.toISOString()}',
         ${data.description ? `'${data.description}'` : 'NULL'},
         ${data.type ? `'${data.type}'` : 'NULL'},
         ${data.location ? `'${data.location}'` : 'NULL'},
         '${JSON.stringify(assignedTAs)}',
         ${data.status ? `'${data.status}'` : 'NULL'},
         ${data.instructor ? `'${data.instructor}'` : 'NULL'},
         ${data.createdBy ? `'${data.createdBy}'` : 'NULL'},
         ${data.notes ? `'${data.notes}'` : 'NULL'}
       )
       RETURNING *`
    );
    return NextResponse.json(result.rows[0], { status: 201 });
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
    const startISO = toISOStringSafe(data.start, 'start');
    const endISO = toISOStringSafe(data.end, 'end');
    const start = new Date(startISO);
    const end = new Date(endISO);
    const assignedTAs = Array.isArray(data.assignedTAs) ? data.assignedTAs : [];

    // Use raw SQL to update all fields except id
    const result = await db.execute(
      `UPDATE events SET
        title = '${data.title}',
        start = '${start.toISOString()}',
        "end" = '${end.toISOString()}',
        description = ${data.description ? `'${data.description}'` : 'NULL'},
        type = ${data.type ? `'${data.type}'` : 'NULL'},
        location = ${data.location ? `'${data.location}'` : 'NULL'},
        assigned_tas = '${JSON.stringify(assignedTAs)}',
        status = ${data.status ? `'${data.status}'` : 'NULL'},
        instructor = ${data.instructor ? `'${data.instructor}'` : 'NULL'},
        created_by = ${data.createdBy ? `'${data.createdBy}'` : 'NULL'},
        notes = ${data.notes ? `'${data.notes}'` : 'NULL'}
      WHERE id = '${data.id}'
      RETURNING *`
    );
    if (!result.rows || !result.rows[0]) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
    return NextResponse.json(result.rows[0]);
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