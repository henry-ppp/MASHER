import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '@/lib/notifications/notificationService';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ Notifications API: No authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    console.log('🔍 Notifications API: Verifying token...');
    
    let payload;
    try {
      payload = verifyToken(token);
    } catch (error) {
      console.log('❌ Notifications API: Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    if (!payload?.id) {
      console.log('❌ Notifications API: No user ID in payload');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    console.log('✅ Notifications API: Token verified for user:', payload.id);
    
    // Fetch notifications for the current user with role-based filtering
    const userNotifications = await notificationService.getUserNotifications(payload.id);
    console.log('📊 Notifications API: Found', userNotifications.length, 'notifications');
    
    return NextResponse.json({ notifications: userNotifications });
  } catch (error) {
    console.error('❌ Notifications API: Error:', error);
    return NextResponse.json({ error: 'Failed to fetch notifications' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ Notifications API POST: No authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    console.log('🔍 Notifications API POST: Verifying token...');
    
    let payload;
    try {
      payload = verifyToken(token);
    } catch (error) {
      console.log('❌ Notifications API POST: Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    if (!payload?.id) {
      console.log('❌ Notifications API POST: No user ID in payload');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { notificationId } = body;

    console.log('✅ Notifications API POST: Marking notification as read for user:', payload.id);

    // Mark notification(s) as read using the service
    await notificationService.markNotificationAsRead(payload.id, notificationId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Notifications API POST: Error:', error);
    return NextResponse.json({ error: 'Failed to update notifications' }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ Notifications API DELETE: No authorization header');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    console.log('🔍 Notifications API DELETE: Verifying token...');
    
    let payload;
    try {
      payload = verifyToken(token);
    } catch (error) {
      console.log('❌ Notifications API DELETE: Token verification failed:', error);
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }
    
    if (!payload?.id) {
      console.log('❌ Notifications API DELETE: No user ID in payload');
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { notificationId } = body;

    console.log('✅ Notifications API DELETE: Deleting notification for user:', payload.id);

    // Delete notification and clear related history using the service
    await notificationService.deleteNotification(payload.id, notificationId);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('❌ Notifications API DELETE: Error:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return NextResponse.json({ 
      error: 'Failed to delete notification',
      details: errorMessage
    }, { status: 500 });
  }
} 