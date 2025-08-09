import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { roles } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🧪 Checking Terms Data via API...');

    // 1. Check all terms in database
    console.log('📅 Checking all terms in database...');
    const allTerms = await db.select().from(terms);
    
    console.log(`📋 Total terms found: ${allTerms.length}`);
    
    if (allTerms.length === 0) {
      return NextResponse.json({
        error: 'No terms found in database!',
        message: 'You need to add terms to the database with start dates.',
        data: {
          totalTerms: 0,
          upcomingTerms: 0,
          instructorUsers: 0
        }
      }, { status: 404 });
    }

    // 2. Check for upcoming terms (within next 30 days)
    console.log('🔍 Checking for upcoming terms (next 30 days)...');
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log(`📅 Current time: ${now.toISOString()}`);
    console.log(`📅 30 days from now: ${thirtyDaysFromNow.toISOString()}`);

    const upcomingTerms = await db
      .select()
      .from(terms)
      .where(
        and(
          gte(terms.startDate, now),
          lte(terms.startDate, thirtyDaysFromNow)
        )
      );

    console.log(`📋 Upcoming terms found: ${upcomingTerms.length}`);

    // 3. Check instructor users
    console.log('👨‍🏫 Checking instructor users...');
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Instructor users found: ${instructorRoles.length}`);

    // 4. Test the notification logic
    console.log('🔔 Testing notification logic...');
    const notificationLogic = [];
    
    for (const term of upcomingTerms) {
      const daysUntil = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      // Check which reminders should be sent
      const reminderSchedule = [30, 14, 7, 2, 1];
      const applicableReminders = reminderSchedule.filter(day => daysUntil <= day);
      
      notificationLogic.push({
        termCode: term.code,
        termName: term.name,
        daysUntil,
        applicableReminders,
        shouldSendReminder: applicableReminders.length > 0,
        reminderType: applicableReminders.length > 0 ? `${applicableReminders[0]}-day` : 'none'
      });
    }

    const result = {
      message: 'Terms data check completed',
      timestamp: new Date().toISOString(),
      data: {
        totalTerms: allTerms.length,
        allTerms: allTerms.map(t => ({
          code: t.code,
          name: t.name,
          startDate: t.startDate.toISOString(),
          endDate: t.endDate.toISOString()
        })),
        upcomingTerms: upcomingTerms.length,
        upcomingTermsData: upcomingTerms.map(t => ({
          code: t.code,
          name: t.name,
          startDate: t.startDate.toISOString(),
          daysUntilStart: Math.ceil((t.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        })),
        instructorUsers: instructorRoles.length,
        instructorUserIds: instructorRoles.map(r => r.userId),
        notificationLogic,
        currentTime: now.toISOString(),
        thirtyDaysFromNow: thirtyDaysFromNow.toISOString()
      }
    };

    if (upcomingTerms.length === 0) {
      result.message = 'No upcoming terms found! This is why notifications aren\'t updating.';
      result.data.closestFutureTerm = null;
      
      // Show the closest future term
      const futureTerms = allTerms.filter(t => t.startDate > now).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
      if (futureTerms.length > 0) {
        const closest = futureTerms[0];
        const daysUntil = Math.ceil((closest.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        result.data.closestFutureTerm = {
          code: closest.code,
          name: closest.name,
          startDate: closest.startDate.toISOString(),
          daysUntil
        };
      }
    }

    if (instructorRoles.length === 0) {
      result.message = 'No instructor users found! This is another problem.';
    }

    if (upcomingTerms.length > 0 && instructorRoles.length > 0) {
      result.message = 'Everything looks good! Notifications should work.';
    }

    console.log('✅ Terms data check completed via API');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error checking terms data:', error);
    return NextResponse.json({
      error: 'Failed to check terms data',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 