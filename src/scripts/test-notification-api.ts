import { db } from '../db';
import { notifications } from '../db/schema';
import { eq, desc } from 'drizzle-orm';

async function testNotificationAPI() {
  console.log('🧪 Testing Notification API...\n');

  try {
    // 1. Check if notifications exist in database
    console.log('1. Checking existing notifications...');
    const allNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(10);
    
    console.log(`✅ Found ${allNotifications.length} notifications in database`);
    
    if (allNotifications.length > 0) {
      console.log('\nRecent notifications:');
      allNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ID: ${notification.id}`);
        console.log(`     Title: "${notification.title}"`);
        console.log(`     Recipient: ${notification.recipientId}`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Is Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
        console.log('');
      });
    }

    // 2. Test the notification API endpoint
    console.log('2. Testing notification API endpoint...');
    
    // Get a test user ID from existing notifications or use a default
    const testUserId = allNotifications.length > 0 
      ? allNotifications[0].recipientId 
      : '00000000-0000-0000-0000-000000000001';
    
    console.log(`Using test user ID: ${testUserId}`);
    
    // Simulate API call to get notifications
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, testUserId))
      .orderBy(desc(notifications.createdAt));
    
    console.log(`✅ Found ${userNotifications.length} notifications for user ${testUserId}`);
    
    if (userNotifications.length > 0) {
      console.log('\nUser notifications:');
      userNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. "${notification.title}"`);
        console.log(`     Body: "${notification.body}"`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Is Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
      });
    }

    // 3. Check for unread notifications
    console.log('\n3. Checking unread notifications...');
    const unreadNotifications = userNotifications.filter(n => !n.isRead);
    console.log(`✅ Found ${unreadNotifications.length} unread notifications for user ${testUserId}`);
    
    if (unreadNotifications.length > 0) {
      console.log('\nUnread notifications:');
      unreadNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. "${notification.title}"`);
      });
    }

    console.log('\n🎉 Notification API test completed!');

  } catch (error) {
    console.error('❌ Notification API test failed:', error);
    if (error instanceof Error) {
      console.error('Error details:', error.message);
      console.error('Stack trace:', error.stack);
    }
  } finally {
    await db.end();
  }
}

testNotificationAPI().catch(console.error); 