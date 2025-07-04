import { NextResponse } from 'next/server';

export async function GET() {
  // Sample TA list
  const tas = [
    { id: 'ta1', name: 'Alice Johnson' },
    { id: 'ta2', name: 'Bob Smith' },
    { id: 'ta3', name: 'Charlie Lee' },
    { id: 'ta4', name: 'Dana Kim' },
    { id: 'ta5', name: 'Evan Patel' },
  ];
  return NextResponse.json(tas);
} 