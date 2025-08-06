import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    console.log('🔔 Create: Creating a simple test notification...');

    // Get instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    if (instructorRoles.length === 0) {
      return NextResponse.json({
        error: 'No instructor users found',
        message: 'Cannot create test notification without instructor users'
      }, { status: 404 });
    }

    const testUserId = instructorRoles[0].userId;
    console.log(`👤 Creating test notification for user: ${testUserId}`);

    // Create a simple test notification
    const [newNotification] = await db.insert(notifications).values({
      recipientId: testUserId,
      title: 'Test Notification',
      body: 'This is a test notification to verify the system is working.',
      channel: 'in_app',
      isRead: false,
    }).returning();

    console.log(`✅ Test notification created with ID: ${newNotification.id}`);

    // Verify the notification was created
    const createdNotification = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, newNotification.id))
      .limit(1);

    const result = {
      message: 'Test notification created successfully',
      timestamp: new Date().toISOString(),
      data: {
        notificationId: newNotification.id,
        recipientId: testUserId,
        title: newNotification.title,
        body: newNotification.body,
        channel: newNotification.channel,
        isRead: newNotification.isRead,
        createdAt: newNotification.createdAt,
        verification: {
          foundInDB: createdNotification.length > 0,
          notificationInDB: createdNotification[0] ? {
            id: createdNotification[0].id,
            title: createdNotification[0].title,
            body: createdNotification[0].body
          } : null
        }
      }
    };

    console.log('✅ Test notification creation completed');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error creating test notification:', error);
    return NextResponse.json({
      error: 'Failed to create test notification',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 