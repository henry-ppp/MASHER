import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debugging term date calculations...');
    
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('Current date:', now.toISOString());
    console.log('30 days from now:', thirtyDaysFromNow.toISOString());
    
    // Get all terms
    const allTerms = await db.select().from(terms);
    
    let results = [];
    for (const term of allTerms) {
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const isWithinWindow = term.startDate >= now && term.startDate <= thirtyDaysFromNow;
      
      const termInfo = {
        code: term.code,
        name: term.name,
        startDate: term.startDate.toISOString(),
        daysUntilStart,
        isWithinWindow,
        isFuture: term.startDate > now,
        isPast: term.startDate < now
      };
      
      results.push(termInfo);
    }
    
    // Sort by days until start
    results.sort((a, b) => a.daysUntilStart - b.daysUntilStart);
    
    return NextResponse.json({
      message: 'Term date debug completed',
      timestamp: new Date().toISOString(),
      data: {
        currentDate: now.toISOString(),
        thirtyDaysFromNow: thirtyDaysFromNow.toISOString(),
        terms: results,
        upcomingTerms: results.filter(t => t.isWithinWindow),
        nearestTerm: results.find(t => t.isFuture)
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error debugging term dates:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 