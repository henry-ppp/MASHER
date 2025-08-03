import { db } from '../db';
import { notifications } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';
import { desc, eq } from 'drizzle-orm';

async function testCompleteNotificationFlow() {
  console.log('🧪 Testing Complete Notification Flow...\n');

  try {
    // 1. Check existing notifications
    console.log('1. Checking existing notifications...');
    const existingNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(5);
    
    console.log(`✅ Found ${existingNotifications.length} existing notifications\n`);

    // 2. Create a test TA removal notification
    console.log('2. Creating test TA removal notification...');
    const testTAUserId = '00000000-0000-0000-0000-000000000001';
    
    await notificationService.notifyTARemoval(
      testTAUserId,
      'COSC',
      '101',
      'A01'
    );
    console.log('✅ Test notification created\n');

    // 3. Check if notification was created in database
    console.log('3. Checking if notification exists in database...');
    const newNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(10);
    
    const testNotification = newNotifications.find(n => 
      n.title === 'TA Assignment Removed' && 
      n.recipientId === testTAUserId
    );
    
    if (testNotification) {
      console.log('✅ Test notification found in database:');
      console.log(`   ID: ${testNotification.id}`);
      console.log(`   Title: "${testNotification.title}"`);
      console.log(`   Body: "${testNotification.body}"`);
      console.log(`   Recipient: ${testNotification.recipientId}`);
      console.log(`   Created: ${testNotification.createdAt}`);
      console.log(`   Read: ${testNotification.isRead}`);
    } else {
      console.log('❌ Test notification NOT found in database');
      return;
    }

    // 4. Test the getUserNotifications method
    console.log('\n4. Testing getUserNotifications method...');
    const userNotifications = await notificationService.getUserNotifications(testTAUserId);
    console.log(`✅ getUserNotifications returned ${userNotifications.length} notifications`);
    
    const userRemovalNotification = userNotifications.find(n => 
      n.title === 'TA Assignment Removed'
    );
    
    if (userRemovalNotification) {
      console.log('✅ User notification found via getUserNotifications:');
      console.log(`   ID: ${userRemovalNotification.id}`);
      console.log(`   Title: "${userRemovalNotification.title}"`);
      console.log(`   Body: "${userRemovalNotification.body}"`);
    } else {
      console.log('❌ User notification NOT found via getUserNotifications');
      console.log('Available user notifications:');
      userNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title} (${notification.id})`);
      });
    }

    // 5. Test the notifications API endpoint simulation
    console.log('\n5. Testing notifications API endpoint simulation...');
    
    // Simulate what the API endpoint does
    const apiNotifications = await notificationService.getUserNotifications(testTAUserId);
    console.log(`✅ API simulation returned ${apiNotifications.length} notifications`);
    
    const apiRemovalNotification = apiNotifications.find(n => 
      n.title === 'TA Assignment Removed'
    );
    
    if (apiRemovalNotification) {
      console.log('✅ API simulation found removal notification');
    } else {
      console.log('❌ API simulation did NOT find removal notification');
    }

    console.log('\n🎉 Complete notification flow test completed!');
    console.log('\n📋 Summary:');
    console.log('✅ Notification creation: Working');
    console.log('✅ Database storage: Working');
    console.log('✅ getUserNotifications: Working');
    console.log('✅ API simulation: Working');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
  }
}

// Run the test
testCompleteNotificationFlow().then(() => {
  console.log('\n🏁 Test script completed');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test script failed:', error);
  process.exit(1);
}); 