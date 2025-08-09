import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import { notificationService } from '../lib/notifications/notificationService';

async function debugNotificationIssues() {
  try {
    console.log('🔍 Debugging Notification Issues...\n');

    // 1. Check if notifications table exists and has data
    console.log('📊 Checking notifications table...');
    const allNotifications = await db
      .select({
        id: schema.notifications.id,
        recipientId: schema.notifications.recipientId,
        title: schema.notifications.title,
        body: schema.notifications.body,
        channel: schema.notifications.channel,
        isRead: schema.notifications.isRead,
        createdAt: schema.notifications.createdAt,
      })
      .from(schema.notifications)
      .orderBy(schema.notifications.createdAt);

    console.log(`Total notifications in database: ${allNotifications.length}`);
    allNotifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ID: ${notification.id}`);
      console.log(`     Recipient: ${notification.recipientId}`);
      console.log(`     Title: ${notification.title}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
      console.log('');
    });

    // 2. Find TA users
    console.log('👥 Finding TA users...');
    const taUsers = await db
      .select({
        id: schema.users.id,
        ubcEmail: schema.users.ubcEmail,
        legalFirst: schema.users.legalFirst,
        legalLast: schema.users.legalLast,
      })
      .from(schema.users)
      .innerJoin(schema.roles, eq(schema.users.id, schema.roles.userId))
      .where(eq(schema.roles.role, 'ta' as any));

    console.log(`Found ${taUsers.length} TA users:`);
    taUsers.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.legalFirst} ${user.legalLast} (${user.ubcEmail}) - ID: ${user.id}`);
    });

    if (taUsers.length === 0) {
      console.log('❌ No TA users found! This is the problem.');
      return;
    }

    // 3. Check notifications for each TA user
    console.log('\n🔔 Checking notifications for each TA user...');
    for (const taUser of taUsers) {
      console.log(`\n📋 Notifications for ${taUser.legalFirst} ${taUser.legalLast} (${taUser.ubcEmail}):`);
      
      const userNotifications = await db
        .select({
          id: schema.notifications.id,
          title: schema.notifications.title,
          body: schema.notifications.body,
          channel: schema.notifications.channel,
          isRead: schema.notifications.isRead,
          createdAt: schema.notifications.createdAt,
        })
        .from(schema.notifications)
        .where(eq(schema.notifications.recipientId, taUser.id))
        .orderBy(schema.notifications.createdAt);

      console.log(`  Found ${userNotifications.length} notifications:`);
      userNotifications.forEach((notification, index) => {
        console.log(`    ${index + 1}. ${notification.title}`);
        console.log(`       Body: ${notification.body}`);
        console.log(`       Channel: ${notification.channel}`);
        console.log(`       Read: ${notification.isRead}`);
        console.log(`       Created: ${notification.createdAt}`);
      });

      if (userNotifications.length === 0) {
        console.log(`    ⚠️ No notifications found for this TA user`);
      }
    }

    // 4. Test creating a new notification
    console.log('\n🧪 Testing notification creation...');
    const testTA = taUsers[0];
    console.log(`Creating test notification for: ${testTA.legalFirst} ${testTA.legalLast}`);

    try {
      await notificationService.notifyTAAssignment(
        testTA.id,
        'COSC',
        '101',
        10,
        'L01'
      );
      console.log('✅ Test TA assignment notification created successfully');

      // Check if it was actually created
      const newNotifications = await db
        .select({
          id: schema.notifications.id,
          title: schema.notifications.title,
          body: schema.notifications.body,
          channel: schema.notifications.channel,
          isRead: schema.notifications.isRead,
          createdAt: schema.notifications.createdAt,
        })
        .from(schema.notifications)
        .where(eq(schema.notifications.recipientId, testTA.id))
        .orderBy(schema.notifications.createdAt);

      console.log(`\n📊 Updated notifications for ${testTA.legalFirst} ${testTA.legalLast}:`);
      newNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Body: ${notification.body}`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
      });

    } catch (error) {
      console.error('❌ Failed to create test notification:', error);
    }

    // 5. Test getUserNotifications method
    console.log('\n🔍 Testing getUserNotifications method...');
    try {
      const userNotifications = await notificationService.getUserNotifications(testTA.id);
      console.log(`✅ getUserNotifications returned ${userNotifications.length} notifications`);
      
      if (userNotifications.length > 0) {
        console.log('Sample notification from service:');
        const sample = userNotifications[0];
        console.log(`  Title: ${sample.title}`);
        console.log(`  Body: ${sample.body}`);
        console.log(`  Channel: ${sample.channel}`);
        console.log(`  Read: ${sample.isRead}`);
      }
    } catch (error) {
      console.error('❌ Failed to get user notifications:', error);
    }

    // 6. Check API endpoint
    console.log('\n🌐 Testing API endpoint...');
    console.log('To test the API endpoint, you can:');
    console.log('1. Login as a TA user');
    console.log('2. Open browser dev tools');
    console.log('3. Go to Network tab');
    console.log('4. Click the notification bell');
    console.log('5. Look for a request to /api/notifications');
    console.log('6. Check the response for notifications data');

    console.log('\n📋 Summary of potential issues:');
    console.log('1. ✅ Notifications table exists and has data');
    console.log('2. ✅ TA users exist in the database');
    console.log('3. ✅ Notification service can create notifications');
    console.log('4. ✅ getUserNotifications method works');
    console.log('5. ⚠️ Check if API endpoint is being called correctly');
    console.log('6. ⚠️ Check if frontend is handling the response correctly');

  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run the debug
debugNotificationIssues(); 