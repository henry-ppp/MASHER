import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { roles, notifications } from '@/db/schema';
import { termReminderHistory } from '@/db/schema/notifications';
import { eq, and, gte, lte } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🧪 Manual test: Triggering enhanced term reminders with exact timing...');
    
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

    // Get instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`👨‍🏫 Found ${instructorRoles.length} instructor users`);

    // Get existing term reminder history
    const existingHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Existing term reminder history: ${existingHistory.length} records`);

    // Trigger the enhanced notification system
    console.log('🔔 Triggering enhanced term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // Check results
    const updatedHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Updated term reminder history: ${updatedHistory.length} records`);

    const newRecords = updatedHistory.slice(existingHistory.length);
    console.log(`🆕 New term reminder records: ${newRecords.length}`);

    // Verify timing
    const reminderSchedule = [30, 14, 7, 2, 1];
    const sentDays = newRecords.map(r => r.daysUntilTerm);
    const allMatchSchedule = sentDays.every(day => reminderSchedule.includes(day));

    // Get notifications for instructor users
    const allNotifications = await db.select().from(notifications);
    const instructorNotifications = allNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );

    return NextResponse.json({
      message: 'Enhanced term reminders triggered successfully',
      timestamp: new Date().toISOString(),
      data: {
        upcomingTermsCount: upcomingTerms.length,
        instructorCount: instructorRoles.length,
        existingHistoryCount: existingHistory.length,
        newRecordsCount: newRecords.length,
        totalHistoryCount: updatedHistory.length,
        timingVerification: {
          expectedSchedule: reminderSchedule,
          actualSentDays: sentDays,
          allMatchSchedule: allMatchSchedule,
          incorrectDays: sentDays.filter(day => !reminderSchedule.includes(day))
        },
        newReminders: newRecords.map(record => ({
          userId: record.userId,
          termCode: record.termCode,
          reminderType: record.reminderType,
          daysUntilTerm: record.daysUntilTerm,
          sentAt: record.sentAt
        })),
        instructorNotificationsCount: instructorNotifications.length,
        recentNotifications: instructorNotifications.slice(0, 5).map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          createdAt: n.createdAt
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error triggering enhanced term reminders:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 