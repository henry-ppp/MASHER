import { db, schema } from '../db';
import { eq } from 'drizzle-orm';

async function quickTest() {
  try {
    console.log('🧪 Quick notification test...\n');

    // 1. Test database connection
    console.log('📊 Testing database connection...');
    const userCount = await db.select().from(schema.users).limit(1);
    console.log('✅ Database connection successful');

    // 2. Check if notifications table exists
    console.log('\n📋 Checking notifications table...');
    const notificationCount = await db.select().from(schema.notifications).limit(1);
    console.log('✅ Notifications table exists');

    // 3. Check if there are any users
    console.log('\n👥 Checking users...');
    const users = await db.select({
      id: schema.users.id,
      ubcEmail: schema.users.ubcEmail,
    }).from(schema.users).limit(5);

    console.log(`Found ${users.length} users:`);
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.ubcEmail} (${user.id})`);
    });

    if (users.length === 0) {
      console.log('❌ No users found. Please seed the database first.');
      return;
    }

    // 4. Check notifications for first user
    const firstUser = users[0];
    console.log(`\n📋 Checking notifications for ${firstUser.ubcEmail}...`);
    
    const notifications = await db.select({
      id: schema.notifications.id,
      title: schema.notifications.title,
      channel: schema.notifications.channel,
      isRead: schema.notifications.isRead,
    }).from(schema.notifications)
    .where(eq(schema.notifications.recipientId, firstUser.id));

    console.log(`Found ${notifications.length} notifications for this user`);
    
    if (notifications.length > 0) {
      notifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Read: ${notification.isRead}`);
      });
    } else {
      console.log('ℹ️ No notifications found for this user');
    }

    console.log('\n✅ Quick test completed successfully!');

  } catch (error) {
    console.error('❌ Quick test failed:', error);
  } finally {
    process.exit(0);
  }
}

quickTest(); 