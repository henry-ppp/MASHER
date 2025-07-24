import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import { notificationService } from '../lib/notifications/notificationService';

async function testCompleteNotificationFlow() {
  try {
    console.log('🧪 Testing Complete Notification Flow...\n');

    // 1. Find a TA user
    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'ta1@ubc.ca'),
    });

    if (!taUser) {
      console.log('❌ No TA user found. Please ensure ta1@ubc.ca exists in the database.');
      return;
    }

    console.log(`✅ Found TA user: ${taUser.ubcEmail} (ID: ${taUser.id})`);

    // 2. Check current notifications for this TA
    console.log('\n📊 Current notifications for TA:');
    const currentNotifications = await db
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

    console.log(`Found ${currentNotifications.length} notifications:`);
    currentNotifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ${notification.title}`);
      console.log(`     Body: ${notification.body}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
      console.log('');
    });

    // 3. Test TA assignment notification
    console.log('🎯 Testing TA Assignment Notification...');
    try {
      await notificationService.notifyTAAssignment(
        taUser.id,
        'COSC',
        '101',
        10,
        'L01'
      );
      console.log('✅ TA assignment notification created successfully');
    } catch (error) {
      console.error('❌ Failed to create TA assignment notification:', error);
    }

    // 4. Test allocation change notification
    console.log('\n🔄 Testing Allocation Change Notification...');
    try {
      await notificationService.notifyAllocationChange(
        taUser.id,
        'COSC',
        '101',
        10,
        15,
        'L01',
        'hours_updated'
      );
      console.log('✅ Allocation change notification created successfully');
    } catch (error) {
      console.error('❌ Failed to create allocation change notification:', error);
    }

    // 5. Test status change notification
    console.log('\n📋 Testing Status Change Notification...');
    try {
      await notificationService.notifyAllocationChange(
        taUser.id,
        'COSC',
        '101',
        10, // oldValue (hours)
        10, // newValue (hours) - same for status change
        'L01',
        'status_changed'
      );
      console.log('✅ Status change notification created successfully');
    } catch (error) {
      console.error('❌ Failed to create status change notification:', error);
    }

    // 6. Check updated notifications
    console.log('\n📊 Updated notifications for TA:');
    const updatedNotifications = await db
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

    console.log(`Found ${updatedNotifications.length} notifications:`);
    updatedNotifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ${notification.title}`);
      console.log(`     Body: ${notification.body}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
      console.log('');
    });

    // 7. Test notification service getUserNotifications method
    console.log('🔍 Testing getUserNotifications method...');
    try {
      const userNotifications = await notificationService.getUserNotifications(taUser.id);
      console.log(`✅ getUserNotifications returned ${userNotifications.length} notifications`);
      
      if (userNotifications.length > 0) {
        console.log('Sample notification:');
        const sample = userNotifications[0];
        console.log(`  Title: ${sample.title}`);
        console.log(`  Body: ${sample.body}`);
        console.log(`  Channel: ${sample.channel}`);
        console.log(`  Read: ${sample.isRead}`);
      }
    } catch (error) {
      console.error('❌ Failed to get user notifications:', error);
    }

    // 8. Test marking notification as read
    if (updatedNotifications.length > 0) {
      console.log('\n✅ Testing Mark as Read...');
      try {
        const firstNotification = updatedNotifications[0];
        await notificationService.markNotificationAsRead(taUser.id, firstNotification.id);
        console.log('✅ Successfully marked notification as read');
        
        // Verify it was marked as read
        const readNotification = await db
          .select({ isRead: schema.notifications.isRead })
          .from(schema.notifications)
          .where(eq(schema.notifications.id, firstNotification.id));
        
        if (readNotification.length > 0) {
          console.log(`✅ Notification read status: ${readNotification[0].isRead}`);
        }
      } catch (error) {
        console.error('❌ Failed to mark notification as read:', error);
      }
    }

    console.log('\n🎉 Complete notification flow test finished successfully!');
    console.log('\n📱 What you should see on the TA dashboard:');
    console.log('1. Notification bell with red dot (if unread notifications)');
    console.log('2. Click bell to see dropdown with notifications');
    console.log('3. Notifications show: TA Assignment, Hours Updated, Status Changed');
    console.log('4. Each notification has title, body, timestamp, and channel');
    console.log('5. "Mark as read" buttons for unread notifications');
    console.log('6. "Mark all read" button in header');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run the test
testCompleteNotificationFlow(); 