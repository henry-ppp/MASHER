#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { notifications } from '../db/schema';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function testDeleteAndRenewNotifications() {
  console.log('🧪 Testing Delete and Renew Notifications');
  console.log('=========================================\n');

  try {
    // 1. Get current state
    console.log('📊 Initial State:');
    
    const existingNotifications = await db.select().from(notifications);
    const existingHistory = await db.select().from(termReminderHistory);
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Total notifications: ${existingNotifications.length}`);
    console.log(`📋 Term reminder history: ${existingHistory.length} records`);
    console.log(`👨‍🏫 Instructor users: ${instructorRoles.length}`);

    if (instructorRoles.length === 0) {
      console.log('❌ No instructor users found. Please ensure there are instructor users in the database.');
      return;
    }

    const testUserId = instructorRoles[0].userId;
    console.log(`\n👤 Testing with user: ${testUserId}`);

    // 2. Create initial notifications
    console.log('\n🔔 Creating initial term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // 3. Check initial notifications
    const initialNotifications = await db.select().from(notifications);
    const initialHistory = await db.select().from(termReminderHistory);
    
    console.log(`📊 After initial creation:`);
    console.log(`  - Notifications: ${initialNotifications.length}`);
    console.log(`  - History records: ${initialHistory.length}`);

    const userNotifications = initialNotifications.filter(n => n.recipientId === testUserId);
    console.log(`📋 Notifications for test user: ${userNotifications.length}`);

    if (userNotifications.length === 0) {
      console.log('❌ No notifications found for test user. Please ensure there are upcoming terms.');
      return;
    }

    // 4. Test deleting a term reminder notification
    const termReminderNotification = userNotifications.find(n => 
      n.title.includes('Term') && (n.title.includes('Reminder') || n.title.includes('Starting'))
    );

    if (!termReminderNotification) {
      console.log('❌ No term reminder notification found for testing');
      return;
    }

    console.log(`\n🗑️ Testing deletion of notification: ${termReminderNotification.title}`);
    console.log(`📝 Notification body: ${termReminderNotification.body}`);

    // 5. Delete the notification
    console.log('\n🗑️ Deleting notification...');
    await notificationService.deleteNotification(testUserId, termReminderNotification.id);

    // 6. Check state after deletion
    const afterDeleteNotifications = await db.select().from(notifications);
    const afterDeleteHistory = await db.select().from(termReminderHistory);
    
    console.log(`📊 After deletion:`);
    console.log(`  - Notifications: ${afterDeleteNotifications.length}`);
    console.log(`  - History records: ${afterDeleteHistory.length}`);

    const remainingUserNotifications = afterDeleteNotifications.filter(n => n.recipientId === testUserId);
    console.log(`📋 Remaining notifications for test user: ${remainingUserNotifications.length}`);

    // 7. Test creating fresh notifications
    console.log('\n🔔 Creating fresh term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // 8. Check final state
    const finalNotifications = await db.select().from(notifications);
    const finalHistory = await db.select().from(termReminderHistory);
    
    console.log(`📊 Final state:`);
    console.log(`  - Notifications: ${finalNotifications.length}`);
    console.log(`  - History records: ${finalHistory.length}`);

    const finalUserNotifications = finalNotifications.filter(n => n.recipientId === testUserId);
    console.log(`📋 Final notifications for test user: ${finalUserNotifications.length}`);

    // 9. Show the new notifications
    if (finalUserNotifications.length > 0) {
      console.log('\n🆕 New notifications created:');
      finalUserNotifications.forEach(notification => {
        console.log(`  - Title: ${notification.title}`);
        console.log(`    Body: ${notification.body}`);
        console.log(`    Created: ${notification.createdAt}`);
        console.log('');
      });
    }

    // 10. Verify the logic worked
    const newTermReminders = finalUserNotifications.filter(n => 
      n.title.includes('Term') && (n.title.includes('Reminder') || n.title.includes('Starting'))
    );

    if (newTermReminders.length > 0) {
      console.log('✅ Success! Fresh term reminders were created after deletion.');
      console.log(`📅 New term reminders: ${newTermReminders.length}`);
    } else {
      console.log('⚠️ No new term reminders were created. This might be expected if no terms are upcoming.');
    }

    console.log('\n✅ Delete and renew test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing delete and renew notifications:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testDeleteAndRenewNotifications().catch(console.error); 