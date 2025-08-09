import { NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { users } from '@/db/schema/users';
import { eq } from 'drizzle-orm';
import { courses } from '@/db/schema/academic';

// Sample event data
const sampleEvents = [
  {
    title: 'Short Meeting about Assignments',
    start: new Date('2024-09-10T09:00:00Z'),
    end: new Date('2024-09-10T10:30:00Z'),
    description: 'Meeting about first lecture and assignments of the term covering basic algorithmic concepts.',
    type: 'lecture',
    location: 'Room 101',
    assignedTAs: JSON.stringify(['Alice Brown', 'Bob Wilson']),
    status: 'scheduled',
    instructor: 'Dr. Sarah Smith',
    notes: 'Bring course syllabus.'
  },
  {
    title: 'Discussion about the first Lab',
    start: new Date('2024-09-12T14:00:00Z'),
    end: new Date('2024-09-12T16:00:00Z'),
    description: 'Discussion about the first Lab with TAs',
    type: 'lab',
    location: 'Lab 202',
    assignedTAs: JSON.stringify(['Carol Davis']),
    status: 'scheduled',
    instructor: 'Dr. Michael Johnson',
    notes: ''
  },
  {
    title: 'Office Hours',
    start: new Date('2024-09-15T11:00:00Z'),
    end: new Date('2024-09-15T12:00:00Z'),
    description: 'Weekly office hours for student questions.',
    type: 'office hours',
    location: 'Room 303',
    assignedTAs: JSON.stringify(['David Miller']),
    status: 'scheduled',
    instructor: 'Dr. Emily Wilson',
    notes: ''
  }
];

export async function POST() {
  try {
    if (process.env.NODE_ENV === 'production') {
      return NextResponse.json({ error: 'Seed endpoints are not available in production' }, { status: 403 });
    }
    await db.delete(events);
    // Ensure at least one course exists
    let [course] = await db.select().from(courses).limit(1);
    if (!course) {
      [course] = await db.insert(courses).values({
        subject: 'TEST',
        number: '100',
        title: 'Test Course',
        description: 'A course for event seeding.'
      }).returning();
    }
    // Insert sample events with courseId, omitting id and createdBy
    const eventsWithCourse = sampleEvents.map(e => ({
      ...e,
      courseId: course.id
    }));
    const inserted = await db.insert(events).values(eventsWithCourse).returning();
    return NextResponse.json({ message: `Seeded ${inserted.length} events`, events: inserted });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : String(err) },
      { status: 500 }
    );
  }
}

export async function GET() {
  const allEvents = await db.select().from(events);
  return NextResponse.json({ events: allEvents, count: allEvents.length });
}

export async function DELETE() {
  await db.delete(events);
  return NextResponse.json({ message: 'All events deleted' });
} 