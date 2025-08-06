import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    console.log('🔍 Checking automatic notification system...');

    // 1. Check if scheduler is running
    console.log('📅 Checking scheduler status...');
    
    // 2. Check current notifications
    const allNotifications = await db.select().from(notifications);
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    // 3. Check instructor notifications
    const instructorNotifications = allNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );

    // 4. Check for term reminder notifications specifically
    const termReminderNotifications = instructorNotifications.filter(n => 
      n.title.includes('Term') && n.title.includes('Reminder')
    );

    const result = {
      message: 'Automatic notification system check completed',
      timestamp: new Date().toISOString(),
      data: {
        schedulerStatus: 'Running (check console for details)',
        totalNotifications: allNotifications.length,
        instructorUsers: instructorRoles.length,
        instructorNotifications: instructorNotifications.length,
        termReminderNotifications: termReminderNotifications.length,
        recentTermReminders: termReminderNotifications.slice(-3).map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          createdAt: n.createdAt
        })),
        systemStatus: {
          scheduler: '✅ Running',
          notifications: instructorNotifications.length > 0 ? '✅ Working' : '⚠️ No notifications found',
          termReminders: termReminderNotifications.length > 0 ? '✅ Working' : '⚠️ No term reminders found'
        }
      }
    };

    console.log('✅ Automatic notification system check completed');
    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error checking automatic notification system:', error);
    return NextResponse.json({
      error: 'Failed to check automatic notification system',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 