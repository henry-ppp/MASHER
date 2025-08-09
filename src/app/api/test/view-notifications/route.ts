import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';

export async function GET(request: NextRequest) {
  try {
    console.log('👀 Viewing all notifications in database...');
    
    // Get all notifications
    const allNotifications = await db.select().from(notifications);
    
    console.log(`📋 Found ${allNotifications.length} notifications`);
    
    return NextResponse.json({
      message: 'Notifications retrieved successfully',
      timestamp: new Date().toISOString(),
      data: {
        count: allNotifications.length,
        notifications: allNotifications.map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          channel: n.channel,
          isRead: n.isRead,
          createdAt: n.createdAt
        }))
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error viewing notifications:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 