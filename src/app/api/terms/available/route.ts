import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';

export async function GET(request: NextRequest) {
  try {
    // Get all terms from the database
    const allTerms = await db.select().from(terms);
    
    // Get current year for filtering
    const currentYear = new Date().getFullYear();
    
    // Filter terms to show current year and next year
    const relevantTerms = allTerms.filter(term => {
      const termYear = parseInt(term.code.substring(0, 4));
      return termYear >= currentYear && termYear <= currentYear + 1;
    });
    
    // Format terms for the frontend
    const formattedTerms = relevantTerms.map(term => ({
      id: term.id,
      code: term.code, // e.g., "2025W1"
      name: term.name, // e.g., "Winter Term 1 2025"
      displayName: `${term.name} (${term.code})`, // e.g., "Winter Term 1 2025 (2025W1)"
      startDate: term.startDate,
      endDate: term.endDate
    }));

    // Sort by start date (most recent first)
    formattedTerms.sort((a, b) => new Date(b.startDate).getTime() - new Date(a.startDate).getTime());

    return NextResponse.json(formattedTerms);
  } catch (error) {
    console.error('Error fetching available terms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch terms' },
      { status: 500 }
    );
  }
} 