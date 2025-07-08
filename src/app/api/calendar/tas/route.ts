import { NextRequest, NextResponse } from 'next/server';

// In-memory TA store
let tas = [
  { id: 'ta1', name: 'Alice Johnson' },
  { id: 'ta2', name: 'Bob Smith' },
  { id: 'ta3', name: 'Charlie Lee' },
  { id: 'ta4', name: 'Dana Kim' },
  { id: 'ta5', name: 'Evan Patel' },
];

export async function GET() {
  return NextResponse.json(tas);
}

export async function POST(req: NextRequest) {
  const data = await req.json();
  const newTA = { ...data, id: Date.now().toString() };
  tas.push(newTA);
  return NextResponse.json(newTA, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const data = await req.json();
  const idx = tas.findIndex(t => t.id === data.id);
  if (idx === -1) return NextResponse.json({ error: 'TA not found' }, { status: 404 });
  tas[idx] = { ...tas[idx], ...data };
  return NextResponse.json(tas[idx]);
}

export async function DELETE(req: NextRequest) {
  const { id } = await req.json();
  tas = tas.filter(t => t.id !== id);
  return NextResponse.json({ success: true });
} 