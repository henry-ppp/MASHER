import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    let payload;
    try {
      payload = verifyToken(token);
    } catch (error) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    if (!payload?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { notificationId } = body;

    console.log('🔍 Debug delete - User ID:', payload.id);
    console.log('🔍 Debug delete - Notification ID:', notificationId);

    // Check if notification exists
    const existingNotification = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.recipientId, payload.id)
        )
      )
      .limit(1);

    console.log('🔍 Debug delete - Found notification:', existingNotification.length > 0);

    if (existingNotification.length === 0) {
      // Check if notification exists at all
      const anyNotification = await db
        .select()
        .from(notifications)
        .where(eq(notifications.id, notificationId))
        .limit(1);

      console.log('🔍 Debug delete - Notification exists at all:', anyNotification.length > 0);

      if (anyNotification.length > 0) {
        console.log('🔍 Debug delete - Notification belongs to user:', anyNotification[0].recipientId);
      }

      return NextResponse.json({ 
        error: 'Notification not found or not owned by user',
        debug: {
          notificationExists: anyNotification.length > 0,
          notificationOwner: anyNotification.length > 0 ? anyNotification[0].recipientId : null,
          requestedBy: payload.id
        }
      }, { status: 404 });
    }

    // Try to delete
    const deleteResult = await db
      .delete(notifications)
      .where(
        and(
          eq(notifications.id, notificationId),
          eq(notifications.recipientId, payload.id)
        )
      );

    console.log('🔍 Debug delete - Delete result:', deleteResult);

    // Verify deletion
    const afterDelete = await db
      .select()
      .from(notifications)
      .where(eq(notifications.id, notificationId))
      .limit(1);

    console.log('🔍 Debug delete - After delete check:', afterDelete.length);

    return NextResponse.json({ 
      success: true,
      debug: {
        notificationFound: existingNotification.length > 0,
        deleteResult,
        stillExists: afterDelete.length > 0
      }
    });

  } catch (error) {
    console.error('❌ Debug delete error:', error);
    return NextResponse.json({ 
      error: 'Debug delete failed',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 