import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { termReminderHistory } from '@/db/schema/notifications';
import { eq, and, gte, lte } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const { userId } = await request.json();
    
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      );
    }

    console.log(`🔍 Checking term reminders for user ${userId}...`);
    
    // First, let's check what terms are available
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const upcomingTerms = await db
      .select()
      .from(terms)
      .where(
        and(
          gte(terms.startDate, now),
          lte(terms.startDate, thirtyDaysFromNow)
        )
      );

    console.log(`📅 Found ${upcomingTerms.length} upcoming terms for user ${userId}`);
    
    // Check and send term reminders for the user
    await notificationService.checkAndSendTermRemindersForUser(userId);
    
    // Get the updated notifications for this user
    const userNotifications = await notificationService.getUserNotifications(userId);
    
    // Get term reminder history for this user
    const userHistory = await db
      .select()
      .from(termReminderHistory)
      .where(eq(termReminderHistory.userId, userId))
      .orderBy(termReminderHistory.sentAt);

    return NextResponse.json({
      message: 'Term reminder check completed successfully',
      timestamp: new Date().toISOString(),
      data: {
        userId,
        upcomingTermsCount: upcomingTerms.length,
        upcomingTerms: upcomingTerms.map(t => ({
          code: t.code,
          name: t.name,
          startDate: t.startDate,
          daysUntilStart: Math.ceil((t.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24))
        })),
        notificationsCount: userNotifications.length,
        unreadNotificationsCount: userNotifications.filter(n => !n.isRead).length,
        termReminderHistoryCount: userHistory.length,
        recentNotifications: userNotifications.slice(0, 5).map(n => ({
          id: n.id,
          title: n.title,
          body: n.body,
          isRead: n.isRead,
          createdAt: n.createdAt
        })),
        termReminderHistory: userHistory.map(h => ({
          termCode: h.termCode,
          reminderType: h.reminderType,
          daysUntilTerm: h.daysUntilTerm,
          sentAt: h.sentAt
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error checking term reminders for user:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 