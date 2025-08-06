#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { notifications } from '../db/schema';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function clearAndTestNotifications() {
  console.log('🧹 Clearing and Testing Notifications');
  console.log('=====================================\n');

  try {
    // 1. Get current state
    console.log('📊 Current State:');
    
    const existingNotifications = await db.select().from(notifications);
    const existingHistory = await db.select().from(termReminderHistory);
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Total notifications: ${existingNotifications.length}`);
    console.log(`📋 Term reminder history: ${existingHistory.length} records`);
    console.log(`👨‍🏫 Instructor users: ${instructorRoles.length}`);

    // 2. Clear existing notifications
    console.log('\n🧹 Clearing existing notifications...');
    
    // Clear term reminder history first (due to foreign key constraints)
    await db.delete(termReminderHistory);
    console.log('✅ Cleared term reminder history');
    
    // Clear notifications
    await db.delete(notifications);
    console.log('✅ Cleared all notifications');

    // 3. Verify clearing worked
    const afterClearNotifications = await db.select().from(notifications);
    const afterClearHistory = await db.select().from(termReminderHistory);
    
    console.log(`📊 After clearing:`);
    console.log(`  - Notifications: ${afterClearNotifications.length}`);
    console.log(`  - History records: ${afterClearHistory.length}`);

    // 4. Trigger fresh notifications
    console.log('\n🔔 Triggering fresh term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // 5. Check results
    const newNotifications = await db.select().from(notifications);
    const newHistory = await db.select().from(termReminderHistory);
    
    console.log(`📊 Results:`);
    console.log(`  - New notifications: ${newNotifications.length}`);
    console.log(`  - New history records: ${newHistory.length}`);

    if (newNotifications.length > 0) {
      console.log('\n🆕 New notifications created:');
      newNotifications.forEach(notification => {
        console.log(`  - ID: ${notification.id}`);
        console.log(`    Recipient: ${notification.recipientId}`);
        console.log(`    Title: ${notification.title}`);
        console.log(`    Body: ${notification.body}`);
        console.log(`    Created: ${notification.createdAt}`);
        console.log('');
      });
    }

    if (newHistory.length > 0) {
      console.log('\n🆕 New history records:');
      newHistory.forEach(record => {
        console.log(`  - User: ${record.userId}`);
        console.log(`    Term: ${record.termCode}`);
        console.log(`    Type: ${record.reminderType}`);
        console.log(`    Days: ${record.daysUntilTerm}`);
        console.log(`    Sent: ${record.sentAt}`);
        console.log('');
      });
    }

    // 6. Check instructor-specific notifications
    const instructorNotifications = newNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );
    
    console.log(`📊 Instructor notifications: ${instructorNotifications.length}`);
    
    if (instructorNotifications.length > 0) {
      console.log('\n👨‍🏫 Notifications for instructors:');
      instructorNotifications.forEach(notification => {
        console.log(`  - ${notification.title}`);
        console.log(`    ${notification.body}`);
        console.log(`    Created: ${notification.createdAt}`);
        console.log('');
      });
    }

    console.log('✅ Clear and test completed successfully!');
    console.log('\n💡 Next steps:');
    console.log('  1. Refresh the instructor dashboard');
    console.log('  2. Check the notification bell icon');
    console.log('  3. You should see fresh notifications with updated dates');

  } catch (error) {
    console.error('❌ Error clearing and testing notifications:', error);
  } finally {
    await db.end();
  }
}

// Run the script
clearAndTestNotifications().catch(console.error); 