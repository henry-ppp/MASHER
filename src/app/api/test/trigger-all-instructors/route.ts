import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { roles, notifications } from '@/db/schema';
import { termReminderHistory } from '@/db/schema/notifications';
import { eq, and, gte, lte } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Manual test: Triggering term reminders for ALL instructors...');
    
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    // Get all terms that start within the next 30 days
    const upcomingTerms = await db
      .select()
      .from(terms)
      .where(
        and(
          gte(terms.startDate, now),
          lte(terms.startDate, thirtyDaysFromNow)
        )
      );

    console.log('📅 Upcoming terms:', upcomingTerms.map(t => ({
      code: t.code,
      name: t.name,
      startDate: t.startDate,
      daysUntilStart: Math.ceil((t.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
    })));

    // Get ALL instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`👨‍🏫 Found ${instructorRoles.length} instructor users`);

    // Get existing counts
    const existingNotifications = await db.select().from(notifications);
    const existingHistory = await db.select().from(termReminderHistory);
    
    console.log(`📋 Before: ${existingNotifications.length} notifications, ${existingHistory.length} history records`);

    // Trigger the notification system
    console.log('🔔 Triggering term deadline notifications for all instructors...');
    await notificationService.createTermDeadlineNotifications();

    // Check results
    const updatedNotifications = await db.select().from(notifications);
    const updatedHistory = await db.select().from(termReminderHistory);
    
    const newNotifications = updatedNotifications.length - existingNotifications.length;
    const newHistory = updatedHistory.length - existingHistory.length;
    
    console.log(`📋 After: ${updatedNotifications.length} notifications, ${updatedHistory.length} history records`);
    console.log(`🆕 New: ${newNotifications} notifications, ${newHistory} history records`);

    // Get instructor-specific notifications
    const instructorNotifications = updatedNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );

    // Analyze the results
    const instructorNotificationCounts = new Map<string, number>();
    instructorRoles.forEach(role => {
      const userNotifications = updatedNotifications.filter(n => n.recipientId === role.userId);
      instructorNotificationCounts.set(role.userId, userNotifications.length);
    });

    // Get recent notifications for instructors
    const recentInstructorNotifications = instructorNotifications.slice(-10);

    return NextResponse.json({
      message: 'Term reminders triggered for all instructors',
      timestamp: new Date().toISOString(),
      data: {
        upcomingTermsCount: upcomingTerms.length,
        instructorCount: instructorRoles.length,
        existingNotificationsCount: existingNotifications.length,
        existingHistoryCount: existingHistory.length,
        newNotificationsCount: newNotifications,
        newHistoryCount: newHistory,
        totalNotificationsCount: updatedNotifications.length,
        totalHistoryCount: updatedHistory.length,
        instructorNotificationCounts: Object.fromEntries(instructorNotificationCounts),
        recentInstructorNotifications: recentInstructorNotifications.map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          createdAt: n.createdAt
        })),
        upcomingTerms: upcomingTerms.map(t => ({
          code: t.code,
          name: t.name,
          startDate: t.startDate,
          daysUntilStart: Math.ceil((t.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error triggering term reminders for all instructors:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 