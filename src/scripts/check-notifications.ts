import { db, schema } from '../db';
import { eq } from 'drizzle-orm';

async function checkNotifications() {
  try {
    console.log('🔍 Checking notifications in database...\n');

    // 1. Check all notifications
    const allNotifications = await db
      .select({
        id: schema.notifications.id,
        recipientId: schema.notifications.recipientId,
        title: schema.notifications.title,
        channel: schema.notifications.channel,
        isRead: schema.notifications.isRead,
        createdAt: schema.notifications.createdAt,
      })
      .from(schema.notifications);

    console.log(`📊 Total notifications in database: ${allNotifications.length}`);
    
    if (allNotifications.length > 0) {
      console.log('\n📋 All notifications:');
      allNotifications.forEach((notification, index) => {
        console.log(`  ${index + 1}. ${notification.title}`);
        console.log(`     Recipient: ${notification.recipientId}`);
        console.log(`     Channel: ${notification.channel}`);
        console.log(`     Read: ${notification.isRead}`);
        console.log(`     Created: ${notification.createdAt}`);
      });
    }

    // 2. Check users
    const users = await db
      .select({
        id: schema.users.id,
        ubcEmail: schema.users.ubcEmail,
        legalFirst: schema.users.legalFirst,
        legalLast: schema.users.legalLast,
      })
      .from(schema.users)
      .limit(5);

    console.log(`\n👥 First 5 users:`);
    users.forEach((user, index) => {
      console.log(`  ${index + 1}. ${user.legalFirst} ${user.legalLast} (${user.ubcEmail})`);
      console.log(`     ID: ${user.id}`);
    });

    // 3. Check notifications for first user
    if (users.length > 0) {
      const firstUser = users[0];
      console.log(`\n📋 Notifications for ${firstUser.ubcEmail}:`);
      
      const userNotifications = await db
        .select({
          id: schema.notifications.id,
          title: schema.notifications.title,
          channel: schema.notifications.channel,
          isRead: schema.notifications.isRead,
        })
        .from(schema.notifications)
        .where(eq(schema.notifications.recipientId, firstUser.id));

      console.log(`Found ${userNotifications.length} notifications for this user`);
      
      if (userNotifications.length > 0) {
        userNotifications.forEach((notification, index) => {
          console.log(`  ${index + 1}. ${notification.title}`);
          console.log(`     Channel: ${notification.channel}`);
          console.log(`     Read: ${notification.isRead}`);
        });
      }
    }

    console.log('\n✅ Database check completed!');

  } catch (error) {
    console.error('❌ Error checking notifications:', error);
  } finally {
    process.exit(0);
  }
}

checkNotifications(); 