import { NextResponse } from 'next/server';
import { db } from '@/db';
import { notificationPreferences, notifications, users } from '@/db/schema';
import { testNotificationPreferences, testNotifications } from '@/lib/seed-data';
import { eq } from 'drizzle-orm';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function GET() {
  try {
    checkEnvironment();
    
    const preferenceCount = await db.select().from(notificationPreferences);
    const notificationCount = await db.select().from(notifications);
    
    const totalCount = preferenceCount.length + notificationCount.length;
    return NextResponse.json({ count: totalCount });
  } catch (error) {
    return NextResponse.json({ error: 'Failed to get notification count' }, { status: 500 });
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing users for linking
    const existingUsers = await db.select().from(users);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Clear existing notification data
    await db.delete(notifications);
    await db.delete(notificationPreferences);

    // Link test data with existing user IDs
    const linkedPreferences = testNotificationPreferences.map((pref, index) => ({
      userId: existingUsers[index % existingUsers.length].id,
      channel: pref.channel as 'in_app' | 'email' | 'sms' | 'push',
      isEnabled: pref.isEnabled,
    }));

    const linkedNotifications = testNotifications.map((notif, index) => ({
      ...notif,
      id: notif.id,
      recipientId: existingUsers[index % existingUsers.length].id,
      channel: notif.channel as 'in_app' | 'email' | 'sms' | 'push',
    }));

    // Insert notification data
    const insertedPreferences = await db.insert(notificationPreferences).values(linkedPreferences).returning();
    const insertedNotifications = await db.insert(notifications).values(linkedNotifications).returning();

    const totalCount = insertedPreferences.length + insertedNotifications.length;

    return NextResponse.json({
      message: `Successfully seeded notification data: ${insertedPreferences.length} preferences, ${insertedNotifications.length} notifications`,
      count: totalCount,
    });
  } catch (error) {
    console.error('Error seeding notification data:', error);
    return NextResponse.json(
      { error: `Failed to seed notification data: ${error}` },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete notifications data in correct order
    await db.delete(notifications);
    await db.delete(notificationPreferences);

    return NextResponse.json({
      message: 'All notifications data deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting notifications:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete notifications' },
      { status: 500 }
    );
  }
}