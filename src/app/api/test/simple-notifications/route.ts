import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Simple: Testing basic notification operations...');

    // 1. Test basic database connection
    console.log('📊 Testing database connection...');
    const allNotifications = await db.select().from(notifications);
    console.log(`✅ Database connection works. Total notifications: ${allNotifications.length}`);

    // 2. Test roles query
    console.log('👨‍🏫 Testing roles query...');
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`✅ Roles query works. Instructor users: ${instructorRoles.length}`);

    // 3. Test simple notification query for each instructor
    console.log('📋 Testing notification queries for each instructor...');
    const instructorResults = [];
    
    for (const instructorRole of instructorRoles) {
      try {
        const userNotifications = await db
          .select()
          .from(notifications)
          .where(eq(notifications.recipientId, instructorRole.userId));
        
        instructorResults.push({
          userId: instructorRole.userId,
          notificationsCount: userNotifications.length,
          success: true
        });
        
        console.log(`✅ User ${instructorRole.userId}: ${userNotifications.length} notifications`);
      } catch (error) {
        console.error(`❌ Error querying notifications for user ${instructorRole.userId}:`, error);
        instructorResults.push({
          userId: instructorRole.userId,
          notificationsCount: 0,
          success: false,
          error: error instanceof Error ? error.message : 'Unknown error'
        });
      }
    }

    const result = {
      message: 'Simple notification test completed',
      timestamp: new Date().toISOString(),
      data: {
        totalNotifications: allNotifications.length,
        instructorUsers: instructorRoles.length,
        instructorResults,
        sampleNotifications: allNotifications.slice(0, 3).map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          isRead: n.isRead
        }))
      }
    };

    console.log('✅ Simple notification test completed');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error in simple notification test:', error);
    return NextResponse.json({
      error: 'Simple notification test failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 