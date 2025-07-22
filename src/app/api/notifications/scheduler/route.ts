import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../lib/auth/jwt';
import { notificationScheduler } from '../../../../lib/notifications/scheduler';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication (only admin can view scheduler status)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.includes('admin')) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const status = notificationScheduler.getStatus();
    return NextResponse.json({ 
      success: true, 
      status 
    });
  } catch (error) {
    console.error('Error getting scheduler status:', error);
    return NextResponse.json({ 
      error: 'Failed to get scheduler status' 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication (only admin can manage scheduler)
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.includes('admin')) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const { action, type } = body;

    switch (action) {
      case 'start':
        if (type) {
          switch (type) {
            case 'daily':
              notificationScheduler.startDailyChecks();
              break;
            case 'hourly':
              notificationScheduler.startHourlyChecks();
              break;
            case 'weekly':
              notificationScheduler.startWeeklyChecks();
              break;
            default:
              return NextResponse.json({ error: 'Invalid scheduler type' }, { status: 400 });
          }
        } else {
          notificationScheduler.startAll();
        }
        break;
      
      case 'stop':
        if (type) {
          notificationScheduler.stop(type as 'daily' | 'hourly' | 'weekly');
        } else {
          notificationScheduler.stopAll();
        }
        break;
      
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    }

    const status = notificationScheduler.getStatus();
    return NextResponse.json({ 
      success: true, 
      message: `Scheduler ${action} completed`,
      status 
    });
  } catch (error) {
    console.error('Error managing scheduler:', error);
    return NextResponse.json({ 
      error: 'Failed to manage scheduler' 
    }, { status: 500 });
  }
} 