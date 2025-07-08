import { NextResponse } from 'next/server';
import { db } from '@/db';
import { events } from '@/db/schema/events';
import { users } from '@/db/schema/users';
import { eq } from 'drizzle-orm';

// Sample event data
const sampleEvents = [
  {
    title: 'Lecture: Introduction to Algorithms',
    start: new Date('2024-09-10T09:00:00Z'),
    end: new Date('2024-09-10T10:30:00Z'),
    description: 'First lecture of the term covering basic algorithmic concepts.',
    type: 'lecture',
    location: 'Room 101',
    assignedTAs: JSON.stringify(['Alice Brown', 'Bob Wilson']),
    status: 'scheduled',
    instructor: 'Dr. Sarah Smith',
    notes: 'Bring course syllabus.'
  },
  {
    title: 'Lab: Sorting Algorithms',
    start: new Date('2024-09-12T14:00:00Z'),
    end: new Date('2024-09-12T16:00:00Z'),
    description: 'Hands-on lab for sorting algorithms.',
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
  // Only allow in development
  if (process.env.NODE_ENV === 'production') {
    return NextResponse.json({ error: 'Seed endpoints are not available in production' }, { status: 403 });
  }
  // Clear existing events
  await db.delete(events);
  // Insert sample events
  const inserted = await db.insert(events).values(sampleEvents).returning();
  return NextResponse.json({ message: `Seeded ${inserted.length} events`, events: inserted });
}

export async function GET() {
  const allEvents = await db.select().from(events);
  return NextResponse.json({ events: allEvents, count: allEvents.length });
}

export async function DELETE() {
  await db.delete(events);
  return NextResponse.json({ message: 'All events deleted' });
} 