import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { isAfter } from 'date-fns';

export async function GET(request: NextRequest) {
  try {
    // Get all terms from the database
    const allTerms = await db.select().from(terms);
    
    // Force UTC timezone for consistent behavior
    process.env.TZ = 'UTC';
    
    // Get current date (server time, not affected by client's local time)
    const now = new Date();
    
    console.log(`🔍 Current date: ${now.toISOString().split('T')[0]}`);
    
    // Filter terms: only show terms that haven't started yet (or are currently ongoing)
    const relevantTerms = allTerms.filter(term => {
      const isTermNotStartedYet = isAfter(term.startDate, now);
      
      if (!isTermNotStartedYet) {
        console.log(`⏰ Term ${term.code} started on ${term.startDate}, excluding from options`);
      }
      
      return isTermNotStartedYet;
    });
    
    console.log(`🔍 Found ${relevantTerms.length} relevant terms that haven't started yet`);
    console.log('🔍 Available terms:', relevantTerms.map(t => ({ 
      code: t.code, 
      name: t.name, 
      startDate: t.startDate, 
      endDate: t.endDate 
    })));
    
    // Sort by start date (earliest first) and limit to next 4 terms
    const sortedTerms = relevantTerms.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const limitedTerms = sortedTerms.slice(0, 4);
    
    console.log(`🔍 Limited to next 4 upcoming terms:`, limitedTerms.map(t => ({ 
      code: t.code, 
      name: t.name, 
      startDate: t.startDate 
    })));
    
    // If no terms found, show all terms for debugging
    if (limitedTerms.length === 0) {
      console.log('⚠️ No relevant terms found, showing all terms for debugging:');
      console.log('🔍 All terms in database:', allTerms.map(t => ({ 
        code: t.code, 
        name: t.name, 
        startDate: t.startDate, 
        endDate: t.endDate 
      })));
    }
    
    // Format terms for the frontend
    const formattedTerms = limitedTerms.map(term => ({
      id: term.id,
      code: term.code, // e.g., "2024-25-W1"
      name: term.name, // e.g., "Winter Term 1, 2024-25 Session"
      displayName: `${term.name} (${term.code})`, // e.g., "Winter Term 1, 2024-25 Session (2024-25-W1)"
      startDate: term.startDate,
      endDate: term.endDate,
      applicationDeadline: term.applicationDeadline
    }));

    console.log('✅ Available terms being returned:', formattedTerms.map(t => ({ code: t.code, name: t.name })));

    return NextResponse.json(formattedTerms);
  } catch (error) {
    console.error('Error fetching available terms:', error);
    return NextResponse.json(
      { error: 'Failed to fetch terms' },
      { status: 500 }
    );
  }
} 