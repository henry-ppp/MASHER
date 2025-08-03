import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../lib/auth/jwt';
import { notificationScheduler } from '../../../../lib/notifications/scheduler';

export async function GET(request: NextRequest) {
  try {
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
    const body = await request.json();
    const { action, type } = body;

    console.log(`🔄 Scheduler action requested: ${action} ${type || 'all'}`);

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
      
      case 'run-now':
        // Run term deadline notifications immediately
        console.log('🚀 Running term deadline notifications immediately...');
        const { notificationService } = await import('../../../../lib/notifications/notificationService');
        await notificationService.createTermDeadlineNotifications();
        console.log('✅ Term deadline notifications completed');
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
      error: 'Failed to manage scheduler',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 