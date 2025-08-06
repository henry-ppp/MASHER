import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema';
import { desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    // Fetch all terms ordered by start date (most recent first)
    const allTerms = await db
      .select({
        id: terms.id,
        code: terms.code,
        name: terms.name,
        startDate: terms.startDate,
        endDate: terms.endDate,
      })
      .from(terms)
      .orderBy(desc(terms.startDate));

    // Get current date
    const now = new Date();
    
    // Find current term (term that includes current date)
    const currentTerm = allTerms.find(term => {
      const startDate = new Date(term.startDate);
      const endDate = new Date(term.endDate);
      return now >= startDate && now <= endDate;
    });

    return NextResponse.json({
      terms: allTerms,
      currentTerm: currentTerm || allTerms[0], // Fallback to most recent term if no current term found
    });
  } catch (error) {
    console.error('Error fetching terms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 