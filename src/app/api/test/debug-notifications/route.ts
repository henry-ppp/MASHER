import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '@/lib/notifications/notificationService';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Debug: Checking notifications for all users...');

    // Get all notifications
    const allNotifications = await db.select().from(notifications);
    console.log(`📋 Total notifications in database: ${allNotifications.length}`);

    // Get all instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`👨‍🏫 Instructor users found: ${instructorRoles.length}`);

    // Check notifications for each instructor
    const instructorNotifications = [];
    
    for (const instructorRole of instructorRoles) {
      const userNotifications = await notificationService.getUserNotifications(instructorRole.userId);
      
      instructorNotifications.push({
        userId: instructorRole.userId,
        notificationsCount: userNotifications.length,
        notifications: userNotifications.map(n => ({
          id: n.id,
          title: n.title,
          body: n.body,
          isRead: n.isRead,
          createdAt: n.createdAt,
          channel: n.channel
        }))
      });
    }

    // Get all notifications for instructors (from database directly)
    const instructorNotificationsFromDB = allNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );

    const result = {
      message: 'Notifications debug completed',
      timestamp: new Date().toISOString(),
      data: {
        totalNotificationsInDB: allNotifications.length,
        instructorUsersCount: instructorRoles.length,
        instructorUserIds: instructorRoles.map(r => r.userId),
        instructorNotificationsFromDB: instructorNotificationsFromDB.length,
        instructorNotificationsFromService: instructorNotifications,
        allNotificationsSample: allNotifications.slice(0, 5).map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          isRead: n.isRead,
          createdAt: n.createdAt
        }))
      }
    };

    console.log('✅ Notifications debug completed');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error debugging notifications:', error);
    return NextResponse.json({
      error: 'Failed to debug notifications',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 