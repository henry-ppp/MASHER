import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms, instructors, courseOfferings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Simple test: Checking term deadline notifications...');
    
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('📅 Current time:', now.toISOString());
    console.log('📅 30 days from now:', thirtyDaysFromNow.toISOString());

    // Check all terms
    const allTerms = await db.select().from(terms);
    console.log('📅 All terms in database:', allTerms.length);
    
    let results = [];
    
    for (const term of allTerms) {
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilEnd = Math.ceil((term.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      const termInfo = {
        code: term.code,
        name: term.name,
        startDate: term.startDate.toISOString(),
        endDate: term.endDate.toISOString(),
        daysUntilStart,
        daysUntilEnd,
        isWithinWindow: term.startDate >= now && term.startDate <= thirtyDaysFromNow
      };
      
      if (termInfo.isWithinWindow) {
        // Check for instructors in this term
        const instructorsForTerm = await db
          .select({
            instructorId: instructors.userId,
            instructorName: instructors.name,
            courseOfferingId: instructors.courseOfferingId,
          })
          .from(instructors)
          .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
          .where(eq(courseOfferings.termId, term.id));

        termInfo.instructors = instructorsForTerm;
        termInfo.instructorCount = instructorsForTerm.length;
      }
      
      results.push(termInfo);
    }

    // Check if there are any instructors at all
    const allInstructors = await db.select().from(instructors);
    const allOfferings = await db.select().from(courseOfferings);

    return NextResponse.json({
      message: 'Term analysis completed',
      timestamp: new Date().toISOString(),
      data: {
        currentTime: now.toISOString(),
        thirtyDaysFromNow: thirtyDaysFromNow.toISOString(),
        termsCount: allTerms.length,
        instructorsCount: allInstructors.length,
        offeringsCount: allOfferings.length,
        terms: results
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error in simple term test:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 