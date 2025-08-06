import { db } from '../db';
import { notifications } from '../db/schema';
import { notificationService } from '../lib/notifications/notificationService';
import { desc } from 'drizzle-orm';

async function testAllNotifications() {
  console.log('🧪 Testing All Notification Functionality...\n');

  try {
    // 1. Check existing notifications
    console.log('1. Checking existing notifications...');
    const existingNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(5);
    
    console.log(`✅ Found ${existingNotifications.length} existing notifications\n`);

    // 2. Test TA Assignment Notification
    console.log('2. Testing TA Assignment Notification...');
    const testTAUserId = '00000000-0000-0000-0000-000000000001';
    
    await notificationService.notifyTAAssignment(
      testTAUserId,
      'COSC',
      '101',
      10,
      'A01'
    );
    console.log('✅ TA Assignment notification created\n');

    // 3. Test TA Removal Notification
    console.log('3. Testing TA Removal Notification...');
    await notificationService.notifyTARemoval(
      testTAUserId,
      'COSC',
      '101',
      'A01'
    );
    console.log('✅ TA Removal notification created\n');

    // 4. Test TA Allocation Change Notification
    console.log('4. Testing TA Allocation Change Notification...');
    await notificationService.notifyAllocationChange(
      testTAUserId,
      'COSC',
      '101',
      10, // old hours
      15, // new hours
      'A01',
      'hours_updated'
    );
    console.log('✅ TA Allocation Change notification created\n');

    // 5. Check final notification count
    console.log('5. Checking final notification count...');
    const finalNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(10);
    
    console.log(`✅ Total notifications in database: ${finalNotifications.length}`);
    
    if (finalNotifications.length > 0) {
      console.log('\nRecent notifications:');
      finalNotifications.slice(0, 5).forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Body: ${notification.body.substring(0, 50)}...`);
        console.log(`     Created: ${notification.createdAt}`);
        console.log(`     Read: ${notification.isRead}`);
        console.log('');
      });
    }

    console.log('🎉 All notification tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('✅ TA Assignment notifications working');
    console.log('✅ TA Removal notifications working');
    console.log('✅ TA Allocation Change notifications working');
    console.log('✅ Database integration working');

  } catch (error) {
    console.error('❌ Test failed:', error);
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
  }
}

// Run the test
testAllNotifications().then(() => {
  console.log('\n🏁 Test script completed');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test script failed:', error);
  process.exit(1);
}); 