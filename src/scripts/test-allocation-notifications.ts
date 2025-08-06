#!/usr/bin/env tsx

import { db, schema } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { eq } from 'drizzle-orm';

async function testAllocationNotifications() {
  console.log('🧪 Testing TA Allocation Notifications...\n');

  try {
    // Get a TA user
    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'ta1@ubc.ca'),
    });

    if (!taUser) {
      console.log('❌ No TA user found. Please run the seed script first.');
      return;
    }

    console.log(`✅ Found TA user: ${taUser.legalFirst} ${taUser.legalLast} (${taUser.ubcEmail})`);

    // Get a course
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.subject, 'CPSC'),
    });

    if (!course) {
      console.log('❌ No course found. Please run the seed script first.');
      return;
    }

    console.log(`✅ Found course: ${course.subject} ${course.number}`);

    // Test different notification types
    const testCases = [
      {
        type: 'hours_updated' as const,
        oldHours: 10,
        newHours: 15,
        description: 'Hours increased from 10 to 15'
      },
      {
        type: 'status_changed' as const,
        oldHours: 15,
        newHours: 15,
        description: 'Status changed (same hours)'
      },
      {
        type: 'removed' as const,
        oldHours: 15,
        newHours: 0,
        description: 'TA removed (hours set to 0)'
      }
    ];

    for (const testCase of testCases) {
      console.log(`\n📧 Testing: ${testCase.description}`);
      
      try {
        await notificationService.notifyAllocationChange(
          taUser.id,
          course.subject,
          course.number,
          testCase.oldHours,
          testCase.newHours,
          '101', // Section
          testCase.type
        );
        
        console.log(`✅ ${testCase.type} notification sent successfully`);
      } catch (error) {
        console.error(`❌ Failed to send ${testCase.type} notification:`, error);
      }
    }

    // Check if notifications were created
    console.log('\n📋 Checking created notifications...');
    
    const notifications = await db.query.notifications.findMany({
      where: eq(schema.notifications.recipientId, taUser.id),
      limit: 10
    });

    if (notifications.length > 0) {
      console.log(`✅ Found ${notifications.length} notifications for TA:`);
      notifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title} - ${notification.body}`);
        console.log(`     Channel: ${notification.channel}, Read: ${notification.isRead}`);
      });
    } else {
      console.log('❌ No notifications found for TA');
    }

    // Test email sending
    console.log('\n📧 Testing email notification...');
    try {
      await notificationService.createNotification({
        recipientId: taUser.id,
        title: 'Test Allocation Change',
        body: 'This is a test email for TA allocation changes.',
        channel: 'email'
      });
      console.log('✅ Test email sent successfully');
    } catch (error) {
      console.error('❌ Failed to send test email:', error);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testAllocationNotifications().catch(console.error); 