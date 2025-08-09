import { db } from '../db';
import { notifications } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';
import { desc } from 'drizzle-orm';

async function testTARemovalNotification() {
  console.log('🧪 Testing TA Removal Notification...\n');

  try {
    // 1. Check existing notifications
    console.log('1. Checking existing notifications...');
    const existingNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(3);
    
    console.log(`✅ Found ${existingNotifications.length} existing notifications\n`);

    // 2. Test TA Removal Notification
    console.log('2. Testing TA Removal Notification...');
    const testTAUserId = '00000000-0000-0000-0000-000000000001';
    
    await notificationService.notifyTARemoval(
      testTAUserId,
      'COSC',
      '101',
      'A01'
    );
    console.log('✅ TA Removal notification created\n');

    // 3. Check if notification was created
    console.log('3. Checking if notification was created...');
    const newNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(5);
    
    const removalNotification = newNotifications.find(n => 
      n.title === 'TA Assignment Removed' && 
      n.recipientId === testTAUserId
    );
    
    if (removalNotification) {
      console.log('✅ TA Removal notification found in database:');
      console.log(`   ID: ${removalNotification.id}`);
      console.log(`   Title: "${removalNotification.title}"`);
      console.log(`   Body: "${removalNotification.body}"`);
      console.log(`   Recipient: ${removalNotification.recipientId}`);
      console.log(`   Created: ${removalNotification.createdAt}`);
      console.log(`   Read: ${removalNotification.isRead}`);
    } else {
      console.log('❌ TA Removal notification NOT found in database');
      console.log('Available notifications:');
      newNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title} (${notification.recipientId})`);
      });
    }

    console.log('\n🎉 TA Removal notification test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
  }
}

// Run the test
testTARemovalNotification().then(() => {
  console.log('\n🏁 Test script completed');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test script failed:', error);
  process.exit(1);
}); 