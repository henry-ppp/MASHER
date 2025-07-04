import { NextRequest, NextResponse } from 'next/server';

// In-memory event store
let events = [
  {
    id: '1',
    title: 'Lecture 1',
    description: 'Intro to course',
    type: 'lecture',
    location: 'Room 101',
    assignedTAs: ['Alice Johnson'],
    status: 'Scheduled',
    instructor: 'Prof. Smith',
    createdBy: 'Admin',
    notes: 'Bring slides',
    start: new Date('2024-07-01T10:00:00Z'),
    end: new Date('2024-07-01T12:00:00Z'),
  },
  {
    id: '2',
    title: 'Lab 1',
    description: 'Lab intro',
    type: 'lab',
    location: 'Lab A',
    assignedTAs: ['Bob Smith'],
    status: 'Scheduled',
    instructor: 'Prof. Smith',
    createdBy: 'Admin',
    notes: '',
    start: new Date('2024-07-02T14:00:00Z'),
    end: new Date('2024-07-02T16:00:00Z'),
  },
];

export async function GET() {
  return NextResponse.json(events);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const newEvent = { ...data, id: Date.now().toString() };
  events.push(newEvent);
  return NextResponse.json(newEvent, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  const idx = events.findIndex(e => e.id === data.id);
  if (idx === -1) return NextResponse.json({ error: 'Event not found' }, { status: 404 });
  events[idx] = { ...events[idx], ...data };
  return NextResponse.json(events[idx]);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  events = events.filter(e => e.id !== id);
  return NextResponse.json({ success: true });
} 