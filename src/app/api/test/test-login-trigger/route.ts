import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notificationService } from '@/lib/notifications/notificationService';

export async function POST(request: NextRequest) {
  try {
    console.log('🔔 Testing login trigger for term reminders...');

    const body = await request.json();
    const { userId } = body;

    if (!userId) {
      return NextResponse.json({ error: 'userId is required' }, { status: 400 });
    }

    // 1. Get initial notification count
    const initialNotifications = await db.select().from(notifications);
    const userInitialNotifications = initialNotifications.filter(n => n.recipientId === userId);
    
    console.log(`📊 Initial notifications for user ${userId}: ${userInitialNotifications.length}`);

    // 2. Simulate login trigger (same logic as in login route)
    console.log(`🔔 Simulating login trigger for user ${userId}...`);
    await notificationService.checkAndSendTermRemindersForUser(userId);

    // 3. Get final notification count
    const finalNotifications = await db.select().from(notifications);
    const userFinalNotifications = finalNotifications.filter(n => n.recipientId === userId);
    
    console.log(`📊 Final notifications for user ${userId}: ${userFinalNotifications.length}`);

    // 4. Calculate new notifications
    const newNotifications = userFinalNotifications.length - userInitialNotifications.length;
    
    console.log(`🆕 New notifications created: ${newNotifications}`);

    // 5. Check for duplicates
    const termReminderNotifications = userFinalNotifications.filter(n => 
      n.title.includes('Term') && n.title.includes('Reminder')
    );

    const result = {
      message: 'Login trigger test completed',
      timestamp: new Date().toISOString(),
      data: {
        userId,
        initialNotificationsCount: userInitialNotifications.length,
        finalNotificationsCount: userFinalNotifications.length,
        newNotificationsCreated: newNotifications,
        termReminderNotificationsCount: termReminderNotifications.length,
        hasDuplicates: termReminderNotifications.length > 1,
        success: newNotifications >= 0 && termReminderNotifications.length <= 1,
        notifications: userFinalNotifications.map(n => ({
          id: n.id,
          title: n.title,
          body: n.body,
          createdAt: n.createdAt
        }))
      }
    };

    if (result.data.success) {
      console.log('✅ SUCCESS: Login trigger worked correctly!');
    } else {
      console.log('❌ ISSUE: Login trigger may have created duplicates or failed');
    }

    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error testing login trigger:', error);
    return NextResponse.json({
      error: 'Failed to test login trigger',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 