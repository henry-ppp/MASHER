import { db, schema } from '../db';
import { eq } from 'drizzle-orm';
import { notificationService } from '../lib/notifications/notificationService';

async function createTestNotifications() {
  try {
    console.log('🧪 Creating test notifications...\n');

    // 1. Find or create a test user
    let testUser = await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'test@ubc.ca'),
    });

    if (!testUser) {
      console.log('Creating test user...');
      const newUser = await db.insert(schema.users).values({
        ubcEmail: 'test@ubc.ca',
        username: 'testuser',
        legalFirst: 'Test',
        legalLast: 'User',
        passwordHash: 'hashedpassword',
      }).returning();
      testUser = newUser[0];
      console.log('✅ Created test user:', testUser.id);
    } else {
      console.log('✅ Found existing test user:', testUser.id);
    }

    // 2. Clear existing notifications for this user
    console.log('\n🧹 Clearing existing notifications...');
    await db.delete(schema.notifications)
      .where(eq(schema.notifications.recipientId, testUser.id));
    console.log('✅ Cleared existing notifications');

    // 3. Create test notifications
    console.log('\n📝 Creating test notifications...');
    
    // Test notification 1
    await notificationService.createDualNotification({
      recipientId: testUser.id,
      title: 'Welcome to UBC TA System',
      body: 'Welcome! You have successfully logged into the UBC TA Allocation System.',
    });
    console.log('✅ Created welcome notification');

    // Test notification 2
    await notificationService.createDualNotification({
      recipientId: testUser.id,
      title: 'Test Assignment',
      body: 'You have been assigned as a TA for COSC 101 (Section L01) with 10 hours.',
    });
    console.log('✅ Created assignment notification');

    // Test notification 3
    await notificationService.createDualNotification({
      recipientId: testUser.id,
      title: 'System Update',
      body: 'The TA allocation system has been updated with new features.',
    });
    console.log('✅ Created system update notification');

    // 4. Verify notifications were created
    console.log('\n📊 Verifying notifications...');
    const notifications = await db
      .select({
        id: schema.notifications.id,
        title: schema.notifications.title,
        body: schema.notifications.body,
        channel: schema.notifications.channel,
        isRead: schema.notifications.isRead,
        createdAt: schema.notifications.createdAt,
      })
      .from(schema.notifications)
      .where(eq(schema.notifications.recipientId, testUser.id));

    console.log(`Found ${notifications.length} notifications:`);
    notifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ${notification.title}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
    });

    // 5. Test the service method
    console.log('\n🧪 Testing getUserNotifications service method...');
    const serviceNotifications = await notificationService.getUserNotifications(testUser.id);
    console.log(`Service returned ${serviceNotifications.length} notifications`);

    console.log('\n🎉 Test notifications created successfully!');
    console.log('\n📱 Next steps:');
    console.log('1. Log in with test@ubc.ca');
    console.log('2. Check the notification bell');
    console.log('3. Look for the red dot and click the bell');
    console.log('4. Check browser console for debug messages');

  } catch (error) {
    console.error('❌ Error creating test notifications:', error);
  } finally {
    process.exit(0);
  }
}

createTestNotifications(); 