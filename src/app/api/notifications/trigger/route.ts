import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../lib/auth/jwt';
import { notificationService } from '../../../../lib/notifications/notificationService';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication (only admin or ta_scheduler can trigger notifications)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.includes('admin') && !payload?.roles?.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    // Run all notification checks
    await notificationService.runAllNotificationChecks();

    return NextResponse.json({ 
      success: true, 
      message: 'Notification checks completed successfully' 
    });
  } catch (error) {
    console.error('Error triggering notifications:', error);
    return NextResponse.json({ 
      error: 'Failed to trigger notifications' 
    }, { status: 500 });
  }
} 