import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms, instructors, courseOfferings } from '@/db/schema/academic';
import { roles, notifications } from '@/db/schema';
import { termReminderHistory } from '@/db/schema/notifications';
import { eq, and } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Manual test: Triggering enhanced term deadline notifications...');
    
    // First, let's check what terms exist in the database
    const allTerms = await db.select().from(terms);
    console.log('📅 All terms in database:', allTerms.map(t => ({
      id: t.id,
      code: t.code,
      name: t.name,
      startDate: t.startDate,
      endDate: t.endDate
    })));

    // Check if there are any instructors
    const allInstructors = await db.select().from(instructors);
    console.log('👨‍🏫 All instructors in database:', allInstructors.length);

    // Check if there are any course offerings
    const allOfferings = await db.select().from(courseOfferings);
    console.log('📚 All course offerings in database:', allOfferings.length);

    // Check how many users have instructor role
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log('🎓 Users with instructor role:', instructorRoles.length);
    console.log('🎓 Instructor user IDs:', instructorRoles.map(r => r.userId));

    // Check existing term reminder history
    const existingHistory = await db.select().from(termReminderHistory);
    console.log('📋 Existing term reminder history:', existingHistory.length);

    // Now trigger the enhanced term deadline notifications
    console.log('🔔 Triggering enhanced term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // Check if notifications were created
    const allNotifications = await db.select().from(notifications);
    console.log('📋 Total notifications in database after trigger:', allNotifications.length);
    
    // Check updated term reminder history
    const updatedHistory = await db.select().from(termReminderHistory);
    console.log('📋 Updated term reminder history:', updatedHistory.length);
    
    // Show notifications for instructor users
    for (const instructorRole of instructorRoles) {
      const instructorNotifications = allNotifications.filter(n => n.recipientId === instructorRole.userId);
      console.log(`📋 Notifications for instructor ${instructorRole.userId}:`, instructorNotifications.length);
      instructorNotifications.forEach(n => {
        console.log(`  - ${n.title}: ${n.body}`);
      });
    }

    return NextResponse.json({
      message: 'Enhanced term deadline notifications triggered successfully',
      timestamp: new Date().toISOString(),
      data: {
        termsCount: allTerms.length,
        instructorsCount: allInstructors.length,
        offeringsCount: allOfferings.length,
        instructorRoleCount: instructorRoles.length,
        instructorUserIds: instructorRoles.map(r => r.userId),
        totalNotificationsAfter: allNotifications.length,
        existingHistoryCount: existingHistory.length,
        updatedHistoryCount: updatedHistory.length,
        terms: allTerms.map(t => ({
          code: t.code,
          name: t.name,
          startDate: t.startDate,
          endDate: t.endDate
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error triggering enhanced term deadline notifications:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 