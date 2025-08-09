import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Checking current notifications in database...');
    
    // Get all notifications
    const allNotifications = await db.select().from(notifications);
    console.log(`📋 Found ${allNotifications.length} total notifications in database`);
    
    // Get instructor user IDs
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    const instructorIds = instructorRoles.map(r => r.userId);
    
    // Get notifications for instructors
    const instructorNotifications = allNotifications.filter(n => 
      instructorIds.includes(n.recipientId)
    );
    
    console.log(`👨‍🏫 Found ${instructorNotifications.length} notifications for instructors`);
    
    return NextResponse.json({
      message: 'Current notifications retrieved',
      data: {
        totalNotifications: allNotifications.length,
        instructorNotifications: instructorNotifications.length,
        instructorUserIds: instructorIds,
        notifications: instructorNotifications.map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          channel: n.channel,
          isRead: n.isRead,
          createdAt: n.createdAt,
          updatedAt: n.updatedAt
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error checking notifications:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 