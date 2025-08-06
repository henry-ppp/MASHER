import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { roles } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debugging notification logic step by step...');
    
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('Current date:', now.toISOString());
    console.log('30 days from now:', thirtyDaysFromNow.toISOString());
    
    // Step 1: Get all terms
    const allTerms = await db.select().from(terms);
    console.log(`Step 1: Found ${allTerms.length} total terms`);
    
    // Step 2: Filter terms within 30 days
    const upcomingTerms = allTerms.filter(term => 
      term.startDate >= now && term.startDate <= thirtyDaysFromNow
    );
    console.log(`Step 2: Found ${upcomingTerms.length} terms within 30 days`);
    
    // Step 3: Get instructor user IDs
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    const instructorIds = instructorRoles.map(r => r.userId);
    console.log(`Step 3: Found ${instructorIds.length} instructor user IDs`);
    
    // Step 4: Check each term's notification criteria
    for (const term of upcomingTerms) {
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilEnd = Math.ceil((term.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      console.log(`\n📅 Term: ${term.code} (${term.name})`);
      console.log(`  - Days until start: ${daysUntilStart}`);
      console.log(`  - Days until end: ${daysUntilEnd}`);
      
      // Check start date criteria
      const shouldNotifyStart = (daysUntilStart <= 7 && daysUntilStart > 0) || 
                               (daysUntilStart <= 14 && daysUntilStart > 7);
      console.log(`  - Should notify for start: ${shouldNotifyStart}`);
      
      // Check end date criteria
      const shouldNotifyEnd = daysUntilEnd <= 30 && daysUntilEnd > 20;
      console.log(`  - Should notify for end: ${shouldNotifyEnd}`);
      
      if (shouldNotifyStart || shouldNotifyEnd) {
        console.log(`  ✅ Would send notifications to ${instructorIds.length} instructors`);
      } else {
        console.log(`  ❌ No notifications would be sent (outside criteria)`);
      }
    }
    
    return NextResponse.json({
      message: 'Notification logic debug completed',
      timestamp: new Date().toISOString(),
      data: {
        currentDate: now.toISOString(),
        thirtyDaysFromNow: thirtyDaysFromNow.toISOString(),
        totalTerms: allTerms.length,
        upcomingTerms: upcomingTerms.length,
        instructorCount: instructorIds.length,
        terms: upcomingTerms.map(t => {
          const daysUntilStart = Math.ceil((t.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          const daysUntilEnd = Math.ceil((t.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
          return {
            code: t.code,
            name: t.name,
            daysUntilStart,
            daysUntilEnd,
            shouldNotifyStart: (daysUntilStart <= 7 && daysUntilStart > 0) || (daysUntilStart <= 14 && daysUntilStart > 7),
            shouldNotifyEnd: daysUntilEnd <= 30 && daysUntilEnd > 20
          };
        })
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error debugging notification logic:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 