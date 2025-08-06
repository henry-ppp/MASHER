import { NextRequest, NextResponse } from 'next/server';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🔔 Trigger: Creating notifications and checking visibility...');

    // Get initial state
    const initialNotifications = await db.select().from(notifications);
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Initial notifications: ${initialNotifications.length}`);
    console.log(`👨‍🏫 Instructor users: ${instructorRoles.length}`);

    // Trigger term deadline notifications
    console.log('🔔 Creating term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // Check final state
    const finalNotifications = await db.select().from(notifications);
    const newNotifications = finalNotifications.length - initialNotifications.length;
    
    console.log(`📋 Final notifications: ${finalNotifications.length}`);
    console.log(`🆕 New notifications created: ${newNotifications}`);

    // Check notifications for each instructor
    const instructorResults = [];
    
    for (const instructorRole of instructorRoles) {
      // Get notifications via service
      const userNotifications = await notificationService.getUserNotifications(instructorRole.userId);
      
      // Get notifications directly from DB
      const dbNotifications = finalNotifications.filter(n => n.recipientId === instructorRole.userId);
      
      instructorResults.push({
        userId: instructorRole.userId,
        notificationsViaService: userNotifications.length,
        notificationsViaDB: dbNotifications.length,
        notifications: userNotifications.map(n => ({
          id: n.id,
          title: n.title,
          body: n.body,
          isRead: n.isRead,
          createdAt: n.createdAt
        }))
      });
    }

    const result = {
      message: 'Notifications triggered and checked',
      timestamp: new Date().toISOString(),
      data: {
        initialNotificationsCount: initialNotifications.length,
        finalNotificationsCount: finalNotifications.length,
        newNotificationsCreated: newNotifications,
        instructorUsersCount: instructorRoles.length,
        instructorResults,
        allNotificationsSample: finalNotifications.slice(-5).map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          isRead: n.isRead,
          createdAt: n.createdAt
        }))
      }
    };

    console.log('✅ Notifications trigger and check completed');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error triggering notifications:', error);
    return NextResponse.json({
      error: 'Failed to trigger notifications',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 