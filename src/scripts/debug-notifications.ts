#!/usr/bin/env tsx

import { db } from '../db';
import { notifications, users, roles } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';

async function debugNotifications() {
  console.log('🔍 Debugging Notification System...\n');

  try {
    // 1. Check all users in the database
    console.log('📋 All Users in Database:');
    const allUsers = await db.select().from(users);
    allUsers.forEach(user => {
      console.log(`  - ${user.ubcEmail} (ID: ${user.id})`);
    });
    console.log('');

    // 2. Check all roles in the database
    console.log('👥 All Roles in Database:');
    const allRoles = await db.select().from(roles);
    allRoles.forEach(role => {
      console.log(`  - User ${role.userId}: ${role.role}`);
    });
    console.log('');

    // 3. Check all notifications in the database
    console.log('🔔 All Notifications in Database:');
    const allNotifications = await db.select().from(notifications);
    if (allNotifications.length === 0) {
      console.log('  No notifications found in database');
    } else {
      allNotifications.forEach(notification => {
        console.log(`  - ID: ${notification.id}`);
        console.log(`    Recipient: ${notification.recipientId}`);
        console.log(`    Title: ${notification.title}`);
        console.log(`    Body: ${notification.body}`);
        console.log(`    Channel: ${notification.channel}`);
        console.log(`    Is Read: ${notification.isRead}`);
        console.log(`    Created: ${notification.createdAt}`);
        console.log(`    Metadata: ${JSON.stringify(notification.metadata)}`);
        console.log('');
      });
    }

    // 4. Test notification creation with seeded TA data
    console.log('🧪 Testing Notification Creation...');
    
    // Find a TA user
    const taUser = allUsers.find(u => u.ubcEmail === 'ta1@ubc.ca');
    if (taUser) {
      console.log(`Found TA user: ${taUser.ubcEmail} (ID: ${taUser.id})`);
      
      // Create a test notification for this TA
      await notificationService.notifyTAAssignment(
        taUser.id,
        'COSC',
        '101',
        10,
        '001'
      );
      console.log('✅ Created TA assignment notification for ta1@ubc.ca');
      
      // Test getting notifications for this TA
      const taNotifications = await notificationService.getUserNotifications(taUser.id);
      console.log(`📧 TA has ${taNotifications.length} notifications:`);
      taNotifications.forEach(notification => {
        console.log(`  - ${notification.title}: ${notification.body}`);
      });
    } else {
      console.log('❌ No TA user found with email ta1@ubc.ca');
    }

    // 5. Test notification creation with seeded instructor data
    console.log('\n🧪 Testing Instructor Notification...');
    
    // Find an instructor user
    const instructorUser = allUsers.find(u => u.ubcEmail === 'instructor1@ubc.ca');
    if (instructorUser) {
      console.log(`Found instructor user: ${instructorUser.ubcEmail} (ID: ${instructorUser.id})`);
      
      // Create a test notification for this instructor
      await notificationService.notifyDeadlineReminder(
        instructorUser.id,
        'COSC',
        '101',
        '001',
        new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
        1
      );
      console.log('✅ Created deadline reminder notification for instructor1@ubc.ca');
      
      // Test getting notifications for this instructor
      const instructorNotifications = await notificationService.getUserNotifications(instructorUser.id);
      console.log(`📧 Instructor has ${instructorNotifications.length} notifications:`);
      instructorNotifications.forEach(notification => {
        console.log(`  - ${notification.title}: ${notification.body}`);
      });
    } else {
      console.log('❌ No instructor user found with email instructor1@ubc.ca');
    }

    // 6. Check final notification count
    console.log('\n📊 Final Notification Count:');
    const finalNotifications = await db.select().from(notifications);
    console.log(`Total notifications in database: ${finalNotifications.length}`);

    // 7. Show notifications by recipient
    console.log('\n📋 Notifications by Recipient:');
    const notificationsByRecipient = finalNotifications.reduce((acc, notification) => {
      const recipient = allUsers.find(u => u.id === notification.recipientId);
      const recipientEmail = recipient ? recipient.ubcEmail : notification.recipientId;
      
      if (!acc[recipientEmail]) {
        acc[recipientEmail] = [];
      }
      acc[recipientEmail].push(notification);
      return acc;
    }, {} as Record<string, any[]>);

    Object.entries(notificationsByRecipient).forEach(([email, notifications]) => {
      console.log(`\n${email}:`);
      notifications.forEach(notification => {
        console.log(`  - ${notification.title}`);
      });
    });

  } catch (error) {
    console.error('❌ Error debugging notifications:', error);
  }
}

// Run the debug script
debugNotifications().catch(console.error); 