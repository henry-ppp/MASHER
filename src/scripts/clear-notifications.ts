#!/usr/bin/env tsx

import { db } from '../db';
import { notifications } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';

async function clearAndTestNotifications() {
  console.log('🧹 Clearing all notifications and testing...\n');

  try {
    // 1. Clear all existing notifications
    console.log('🗑️ Clearing all existing notifications...');
    await db.delete(notifications);
    console.log('✅ All notifications cleared');

    // 2. Test creating notifications for seeded users
    console.log('\n🧪 Testing notification creation...');
    
    // Get all users from database
    const { users } = await import('../db/schema');
    const allUsers = await db.select().from(users);
    
    // Find TA and instructor users
    const taUser = allUsers.find(u => u.ubcEmail === 'ta1@ubc.ca');
    const instructorUser = allUsers.find(u => u.ubcEmail === 'instructor1@ubc.ca');
    
    if (taUser) {
      console.log(`\n📧 Creating TA notification for ${taUser.ubcEmail}...`);
      await notificationService.notifyTAAssignment(
        taUser.id,
        'COSC',
        '101',
        10,
        '001'
      );
      console.log('✅ TA assignment notification created');
    }
    
    if (instructorUser) {
      console.log(`\n📧 Creating instructor notification for ${instructorUser.ubcEmail}...`);
      await notificationService.notifyDeadlineReminder(
        instructorUser.id,
        'COSC',
        '101',
        '001',
        new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        1
      );
      console.log('✅ Instructor deadline notification created');
    }

    // 3. Check final state
    console.log('\n📊 Final notification count:');
    const finalNotifications = await db.select().from(notifications);
    console.log(`Total notifications: ${finalNotifications.length}`);
    
    if (finalNotifications.length > 0) {
      console.log('\n📋 Notifications created:');
      finalNotifications.forEach(notification => {
        const recipient = allUsers.find(u => u.id === notification.recipientId);
        const recipientEmail = recipient ? recipient.ubcEmail : notification.recipientId;
        console.log(`  - ${recipientEmail}: ${notification.title}`);
      });
    }

    console.log('\n🎉 Notification system test completed!');
    console.log('\n📝 Next steps:');
    console.log('1. Login as ta1@ubc.ca to see TA notifications');
    console.log('2. Login as instructor1@ubc.ca to see instructor notifications');
    console.log('3. Check that each user only sees their appropriate notifications');

  } catch (error) {
    console.error('❌ Error:', error);
  }
}

// Run the script
clearAndTestNotifications().catch(console.error); 