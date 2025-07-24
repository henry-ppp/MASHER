#!/usr/bin/env tsx

import { db, schema } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { eq } from 'drizzle-orm';

async function testTAAllocationNotification() {
  console.log('🧪 Testing TA Allocation Notification System...\n');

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

    // Test allocation change notification
    console.log('\n📧 Testing TA allocation change notification...');
    
    try {
      await notificationService.notifyAllocationChange(
        taUser.id,
        course.subject,
        course.number,
        10, // Old hours
        15, // New hours
        '101', // Section
        'hours_updated'
      );
      
      console.log('✅ TA allocation change notification sent successfully');
    } catch (error) {
      console.error('❌ Failed to send TA allocation change notification:', error);
    }

    // Wait a moment for the notification to be created
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Check if notification was created in database
    console.log('\n📋 Checking created notification in database...');
    
    const notifications = await db.query.notifications.findMany({
      where: eq(schema.notifications.recipientId, taUser.id),
      limit: 5
    });

    if (notifications.length > 0) {
      console.log(`✅ Found ${notifications.length} notifications for TA:`);
      notifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Body: ${notification.body}`);
        console.log(`     Channel: ${notification.channel}, Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
      });
    } else {
      console.log('❌ No notifications found for TA');
    }

    // Test the API endpoint
    console.log('\n🌐 Testing notifications API endpoint...');
    
    // Create a test token (in real app, this would come from login)
    const testToken = 'test-token'; // This is just for testing
    
    try {
      // Note: In a real test, you would need to create a proper JWT token
      console.log('ℹ️  API endpoint test would require proper JWT authentication');
      console.log('ℹ️  The endpoint is: GET /api/notifications');
      console.log('ℹ️  Headers: Authorization: Bearer <token>');
    } catch (error) {
      console.error('❌ API test failed:', error);
    }

    console.log('\n✅ Test completed!');
    console.log('\n📝 Next steps:');
    console.log('1. Login as TA user (ta1@ubc.ca)');
    console.log('2. Go to dashboard and check notification button');
    console.log('3. Verify notification appears in dropdown');
    console.log('4. Test marking notification as read');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
}

// Run the test
testTAAllocationNotification().catch(console.error); 