import { db, schema } from '../db';
import { eq } from 'drizzle-orm';

async function debugNotificationBell() {
  try {
    console.log('🔍 Debugging Notification Bell Issues...\n');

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

    console.log(`Found ${allNotifications.length} total notifications in database:`);
    allNotifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ${notification.title}`);
      console.log(`     Recipient: ${notification.recipientId}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
    });

    // 2. Check if TA users exist
    console.log('\n👥 Checking TA users...');
    const taUsers = await db
      .select({
        id: schema.users.id,
        ubcEmail: schema.users.ubcEmail,
        legalFirst: schema.users.legalFirst,
        legalLast: schema.users.legalLast,
      })
      .from(schema.users)
      .where(eq(schema.users.ubcEmail, 'ta1@ubc.ca'));

    if (taUsers.length === 0) {
      console.log('❌ No TA user found with email ta1@ubc.ca');
      console.log('Creating test TA user...');
      
      // Create a test TA user
      const newUser = await db.insert(schema.users).values({
        ubcEmail: 'ta1@ubc.ca',
        username: 'ta1',
        legalFirst: 'Test',
        legalLast: 'TA',
        passwordHash: 'hashedpassword',
      }).returning();

      console.log(`✅ Created test TA user: ${newUser[0].id}`);
    } else {
      console.log(`✅ Found TA user: ${taUsers[0].ubcEmail} (ID: ${taUsers[0].id})`);
    }

    // 3. Check notifications for TA user
    const taUser = taUsers[0] || await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'ta1@ubc.ca'),
    });

    if (taUser) {
      console.log('\n📋 Checking notifications for TA user...');
      const taNotifications = await db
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

      console.log(`Found ${taNotifications.length} notifications for TA user:`);
      taNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
      });

      // 4. Test the notification service directly
      console.log('\n🧪 Testing notification service...');
      const { notificationService } = await import('../lib/notifications/notificationService');
      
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
        console.error('❌ Error calling getUserNotifications:', error);
      }

      // 5. Create a test notification if none exist
      if (taNotifications.length === 0) {
        console.log('\n📝 Creating test notification...');
        try {
          await notificationService.createDualNotification({
            recipientId: taUser.id,
            title: 'Test Notification',
            body: 'This is a test notification to verify the bell is working.',
          });
          console.log('✅ Test notification created successfully');
        } catch (error) {
          console.error('❌ Error creating test notification:', error);
        }
      }
    }

    console.log('\n🎯 Debug Summary:');
    console.log('1. Check if notifications exist in database');
    console.log('2. Verify TA user exists');
    console.log('3. Test notification service methods');
    console.log('4. Create test notification if needed');
    console.log('5. Check browser console for API errors');

  } catch (error) {
    console.error('❌ Debug failed:', error);
  } finally {
    process.exit(0);
  }
}

// Run the debug
debugNotificationBell(); 