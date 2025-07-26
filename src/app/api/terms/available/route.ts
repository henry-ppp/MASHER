import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';

export async function GET(request: NextRequest) {
  try {
    // Get all terms from the database
    const allTerms = await db.select().from(terms);
    
    // Get current year and month for intelligent filtering
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = now.getMonth() + 1; // 1-12
    
    // Filter terms based on current date and academic calendar logic
    const relevantTerms = allTerms.filter(term => {
      const termYear = parseInt(term.code.substring(0, 4));
      const termType = term.code.substring(4); // W1, W2, S1, S2
      
      // Academic year logic based on UBC calendar
      if (currentMonth >= 9 && currentMonth <= 12) {
        // September to December: show W2 and S2 of current year
        return termYear === currentYear && (termType === 'W2' || termType === 'S2');
      } else if (currentMonth >= 1 && currentMonth <= 4) {
        // January to April: show S1 and S2 of current year
        return termYear === currentYear && (termType === 'S1' || termType === 'S2');
      } else if (currentMonth >= 5 && currentMonth <= 8) {
        // May to August: show all terms of NEXT year (applying for next academic year)
        return termYear === currentYear + 1;
      } else {
        // Fallback: show current year terms
        return termYear === currentYear;
      }
    });
    
    // If no terms found for the filtered year, fallback to current and next year
    if (relevantTerms.length === 0) {
      const fallbackTerms = allTerms.filter(term => {
        const termYear = parseInt(term.code.substring(0, 4));
        return termYear >= currentYear && termYear <= currentYear + 1;
      });
      relevantTerms.push(...fallbackTerms);
    }
    
    // Format terms for the frontend
    const formattedTerms = relevantTerms.map(term => ({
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