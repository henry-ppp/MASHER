import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { roles } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { notificationService } from '@/lib/notifications/notificationService';

export async function POST(request: NextRequest) {
  try {
    console.log('🧹 Clearing all notifications and testing single notification creation...');

    // 1. Clear all existing notifications
    console.log('🗑️ Clearing all existing notifications...');
    await db.delete(notifications);
    console.log('✅ All notifications cleared');

    // 2. Get instructor count
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`👨‍🏫 Found ${instructorRoles.length} instructor users`);

    // 3. Create term deadline notifications (should create only one per instructor)
    console.log('🔔 Creating term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // 4. Check results
    const finalNotifications = await db.select().from(notifications);
    const instructorNotifications = finalNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );

    console.log(`📊 Results:`);
    console.log(`  - Total notifications created: ${finalNotifications.length}`);
    console.log(`  - Instructor notifications: ${instructorNotifications.length}`);
    console.log(`  - Expected instructor notifications: ${instructorRoles.length}`);

    // 5. Check for duplicates
    const notificationCounts = new Map<string, number>();
    instructorNotifications.forEach(n => {
      const count = notificationCounts.get(n.recipientId) || 0;
      notificationCounts.set(n.recipientId, count + 1);
    });

    const duplicates = Array.from(notificationCounts.entries()).filter(([userId, count]) => count > 1);
    
    const result = {
      message: 'Clear and test single notification completed',
      timestamp: new Date().toISOString(),
      data: {
        instructorUsers: instructorRoles.length,
        totalNotificationsCreated: finalNotifications.length,
        instructorNotificationsCreated: instructorNotifications.length,
        expectedInstructorNotifications: instructorRoles.length,
        hasDuplicates: duplicates.length > 0,
        duplicateUsers: duplicates.map(([userId, count]) => ({ userId, count })),
        success: instructorNotifications.length === instructorRoles.length && duplicates.length === 0,
        notifications: instructorNotifications.map(n => ({
          id: n.id,
          recipientId: n.recipientId,
          title: n.title,
          body: n.body,
          createdAt: n.createdAt
        }))
      }
    };

    if (result.data.success) {
      console.log('✅ SUCCESS: Each instructor has exactly one notification, no duplicates!');
    } else {
      console.log('❌ ISSUE: Duplicates found or incorrect number of notifications');
    }

    return NextResponse.json(result, { status: 200 });

  } catch (error) {
    console.error('❌ Error in clear and test:', error);
    return NextResponse.json({
      error: 'Failed to clear and test notifications',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 