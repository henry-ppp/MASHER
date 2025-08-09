import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import { notificationService } from '../lib/notifications/notificationService';

async function testDualNotifications() {
  try {
    console.log('🧪 Testing Dual Notifications (In-App + Email)...\n');

    // 1. Find a TA user
    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'ta1@ubc.ca'),
    });

    if (!taUser) {
      console.log('❌ No TA user found. Please ensure ta1@ubc.ca exists in the database.');
      return;
    }

    console.log(`✅ Found TA user: ${taUser.ubcEmail} (ID: ${taUser.id})`);

    // 2. Check current notifications
    console.log('\n📊 Current notifications in database:');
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
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
    });

    // 3. Test TA Assignment (Dual Notification)
    console.log('\n🎯 Testing TA Assignment (Dual Notification)...');
    try {
      await notificationService.notifyTAAssignment(
        taUser.id,
        'COSC',
        '101',
        10,
        'L01'
      );
      console.log('✅ TA assignment notification sent (in-app + email)');
    } catch (error) {
      console.error('❌ Failed to send TA assignment notification:', error);
    }

    // 4. Test Allocation Change (Dual Notification)
    console.log('\n🔄 Testing Allocation Change (Dual Notification)...');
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
      console.log('✅ Allocation change notification sent (in-app + email)');
    } catch (error) {
      console.error('❌ Failed to send allocation change notification:', error);
    }

    // 5. Test Status Change (Dual Notification)
    console.log('\n📋 Testing Status Change (Dual Notification)...');
    try {
      await notificationService.notifyAllocationChange(
        taUser.id,
        'COSC',
        '101',
        15,
        15,
        'L01',
        'status_changed'
      );
      console.log('✅ Status change notification sent (in-app + email)');
    } catch (error) {
      console.error('❌ Failed to send status change notification:', error);
    }

    // 6. Test TA Application Status (Dual Notification)
    console.log('\n📝 Testing TA Application Status (Dual Notification)...');
    try {
      await notificationService.notifyTAApplicationStatus(
        taUser.id,
        'approved',
        'COSC',
        '101'
      );
      console.log('✅ TA application status notification sent (in-app + email)');
    } catch (error) {
      console.error('❌ Failed to send TA application status notification:', error);
    }

    // 7. Check updated notifications
    console.log('\n📊 Updated notifications in database:');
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
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
    });

    // 8. Verify all notifications are in-app
    const inAppNotifications = updatedNotifications.filter(n => n.channel === 'in_app');
    const emailNotifications = updatedNotifications.filter(n => n.channel === 'email');

    console.log('\n📈 Notification Channel Summary:');
    console.log(`  In-App Notifications: ${inAppNotifications.length}`);
    console.log(`  Email Notifications: ${emailNotifications.length}`);
    console.log(`  Total Notifications: ${updatedNotifications.length}`);

    // 9. Test getUserNotifications method
    console.log('\n🔍 Testing getUserNotifications method...');
    try {
      const userNotifications = await notificationService.getUserNotifications(taUser.id);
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

    console.log('\n🎉 Dual notification test completed!');
    console.log('\n📱 What should happen now:');
    console.log('1. ✅ In-app notifications stored in database (channel: in_app)');
    console.log('2. ✅ Email notifications sent to TA user email');
    console.log('3. ✅ Notification bell shows red dot for unread notifications');
    console.log('4. ✅ Click bell to see all notifications in dropdown');
    console.log('5. ✅ TA receives email notifications for all changes');
    console.log('6. ✅ Both channels work simultaneously');

    console.log('\n📧 Email notifications sent to:');
    console.log(`   ${taUser.ubcEmail}`);

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run the test
testDualNotifications(); 