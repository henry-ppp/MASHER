import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';

export async function GET(request: NextRequest) {
  try {
    // Get all terms from the database
    const allTerms = await db.select().from(terms);
    
    // Format terms for the frontend
    const formattedTerms = allTerms.map(term => ({
      id: term.id,
      code: term.code, // e.g., "2025W1"
      name: term.name, // e.g., "Winter Term 1 2025"
      displayName: `${term.name} (${term.code})`, // e.g., "Winter Term 1 2025 (2025W1)"
      startDate: term.startDate,
      endDate: term.endDate
    }));

    // Sort by start date (earliest first for better UX)
    formattedTerms.sort((a, b) => new Date(a.startDate).getTime() - new Date(b.startDate).getTime());

    return NextResponse.json(formattedTerms);
  } catch (error) {
    console.error('Error fetching available terms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch terms' },
      { status: 500 }
    );
  }
} 