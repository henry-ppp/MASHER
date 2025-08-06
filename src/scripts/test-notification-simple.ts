import { db } from '../db';
import { notifications } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';

async function testNotificationSystem() {
  console.log('🧪 Testing Notification System...\n');

  try {
    // 1. Check if we can connect to the database
    console.log('1. Testing database connection...');
    const testQuery = await db.select().from(notifications).limit(1);
    console.log('✅ Database connection successful');
    console.log(`   Found ${testQuery.length} existing notifications\n`);

    // 2. Test creating a notification
    console.log('2. Testing notification creation...');
    const testUserId = '00000000-0000-0000-0000-000000000001'; // Test user ID
    
    await notificationService.createNotification({
      recipientId: testUserId,
      title: 'Test Notification',
      body: 'This is a test notification to verify the system is working',
      channel: 'in_app'
    });
    console.log('✅ Notification created successfully\n');

    // 3. Test retrieving notifications
    console.log('3. Testing notification retrieval...');
    const userNotifications = await notificationService.getUserNotifications(testUserId);
    console.log(`✅ Retrieved ${userNotifications.length} notifications for user`);
    
    if (userNotifications.length > 0) {
      const latestNotification = userNotifications[0];
      console.log(`   Latest notification: "${latestNotification.title}"`);
      console.log(`   Body: "${latestNotification.body}"`);
      console.log(`   Channel: ${latestNotification.channel}`);
      console.log(`   Is Read: ${latestNotification.isRead}`);
    }

    // 4. Test TA assignment notification
    console.log('\n4. Testing TA assignment notification...');
    await notificationService.notifyTAAssignment(
      testUserId,
      'COSC',
      '101',
      40,
      '001'
    );
    console.log('✅ TA assignment notification created successfully\n');

    // 5. Check final count
    console.log('5. Final notification count...');
    const finalNotifications = await notificationService.getUserNotifications(testUserId);
    console.log(`✅ Total notifications for test user: ${finalNotifications.length}`);

    console.log('\n🎉 All notification tests passed!');

  } catch (error) {
    console.error('❌ Notification test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
    }
  } finally {
    await db.end();
  }
}

testNotificationSystem().catch(console.error); 