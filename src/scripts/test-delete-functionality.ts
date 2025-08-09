#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { notifications } from '../db/schema';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function testDeleteFunctionality() {
  console.log('🧪 Testing Delete Functionality');
  console.log('==============================\n');

  try {
    // 1. Get current state
    console.log('📊 Current State:');
    
    const existingNotifications = await db.select().from(notifications);
    const existingHistory = await db.select().from(termReminderHistory);
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Total notifications: ${existingNotifications.length}`);
    console.log(`📋 Term reminder history: ${existingHistory.length} records`);
    console.log(`👨‍🏫 Instructor users: ${instructorRoles.length}`);

    if (instructorRoles.length === 0) {
      console.log('❌ No instructor users found.');
      return;
    }

    const testUserId = instructorRoles[0].userId;
    console.log(`\n👤 Testing with user: ${testUserId}`);

    // 2. Create a test notification if none exist
    if (existingNotifications.length === 0) {
      console.log('\n🔔 Creating test notifications...');
      await notificationService.createTermDeadlineNotifications();
    }

    // 3. Get notifications for the test user
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, testUserId));

    console.log(`📋 Notifications for test user: ${userNotifications.length}`);

    if (userNotifications.length === 0) {
      console.log('❌ No notifications found for test user.');
      return;
    }

    // 4. Test deleting the first notification
    const notificationToDelete = userNotifications[0];
    console.log(`\n🗑️ Testing deletion of notification:`);
    console.log(`  - ID: ${notificationToDelete.id}`);
    console.log(`  - Title: ${notificationToDelete.title}`);
    console.log(`  - Body: ${notificationToDelete.body}`);

    // 5. Delete the notification
    console.log('\n🗑️ Deleting notification...');
    await notificationService.deleteNotification(testUserId, notificationToDelete.id);

    // 6. Verify deletion
    const afterDeleteNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, testUserId));

    console.log(`📊 After deletion:`);
    console.log(`  - Remaining notifications: ${afterDeleteNotifications.length}`);

    if (afterDeleteNotifications.length < userNotifications.length) {
      console.log('✅ Success! Notification was deleted.');
      
      // Check if the specific notification is gone
      const deletedNotification = afterDeleteNotifications.find(n => n.id === notificationToDelete.id);
      if (!deletedNotification) {
        console.log('✅ Confirmed: The specific notification was removed from database.');
      } else {
        console.log('❌ Warning: The notification still exists in database.');
      }
    } else {
      console.log('❌ Failed: Notification count did not decrease.');
    }

    // 7. Check term reminder history
    const afterDeleteHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Term reminder history after deletion: ${afterDeleteHistory.length} records`);

    console.log('\n✅ Delete functionality test completed!');

  } catch (error) {
    console.error('❌ Error testing delete functionality:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testDeleteFunctionality().catch(console.error); 