import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { termReminderHistory } from '@/db/schema/notifications';

export async function POST(request: NextRequest) {
  try {
    console.log('🧹 Clearing all notifications and history...');
    
    // Get current counts
    const existingNotifications = await db.select().from(notifications);
    const existingHistory = await db.select().from(termReminderHistory);
    
    console.log(`📋 Before clearing:`);
    console.log(`  - Notifications: ${existingNotifications.length}`);
    console.log(`  - History records: ${existingHistory.length}`);

    // Clear term reminder history first (due to foreign key constraints)
    await db.delete(termReminderHistory);
    console.log('✅ Cleared term reminder history');
    
    // Clear notifications
    await db.delete(notifications);
    console.log('✅ Cleared all notifications');

    // Verify clearing worked
    const afterClearNotifications = await db.select().from(notifications);
    const afterClearHistory = await db.select().from(termReminderHistory);
    
    console.log(`📋 After clearing:`);
    console.log(`  - Notifications: ${afterClearNotifications.length}`);
    console.log(`  - History records: ${afterClearHistory.length}`);

    return NextResponse.json({
      message: 'All notifications and history cleared successfully',
      timestamp: new Date().toISOString(),
      data: {
        clearedNotifications: existingNotifications.length,
        clearedHistoryRecords: existingHistory.length,
        remainingNotifications: afterClearNotifications.length,
        remainingHistoryRecords: afterClearHistory.length
      }
    }, { status: 200 });

  } catch (error) {
    console.error('Error clearing notifications:', error);
    return NextResponse.json(
      { 
        error: 'Internal server error',
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    );
  }
} 