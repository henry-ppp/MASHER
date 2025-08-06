import { db } from '../db';
import { notifications } from '../db/schema';
import { desc } from 'drizzle-orm';

async function checkNotifications() {
  console.log('🔍 Checking notifications in database...\n');

  try {
    // Get all notifications
    const allNotifications = await db
      .select()
      .from(notifications)
      .orderBy(desc(notifications.createdAt))
      .limit(20);
    
    console.log(`📊 Total notifications found: ${allNotifications.length}\n`);
    
    if (allNotifications.length === 0) {
      console.log('❌ No notifications found in database');
      return;
    }

    console.log('📋 Recent notifications:');
    allNotifications.forEach((notification, index) => {
      console.log(`\n${index + 1}. ${notification.title}`);
      console.log(`   ID: ${notification.id}`);
      console.log(`   Recipient: ${notification.recipientId}`);
      console.log(`   Body: ${notification.body.substring(0, 100)}...`);
      console.log(`   Channel: ${notification.channel}`);
      console.log(`   Read: ${notification.isRead}`);
      console.log(`   Created: ${notification.createdAt}`);
    });

    // Check for TA removal notifications specifically
    const removalNotifications = allNotifications.filter(n => 
      n.title === 'TA Assignment Removed'
    );
    
    console.log(`\n🎯 TA Removal notifications found: ${removalNotifications.length}`);
    
    if (removalNotifications.length > 0) {
      console.log('\n📋 TA Removal notifications:');
      removalNotifications.forEach((notification, index) => {
        console.log(`\n${index + 1}. ${notification.title}`);
        console.log(`   Recipient: ${notification.recipientId}`);
        console.log(`   Body: ${notification.body}`);
        console.log(`   Created: ${notification.createdAt}`);
      });
    }

  } catch (error) {
    console.error('❌ Error checking notifications:', error);
  }
}

// Run the check
checkNotifications().then(() => {
  console.log('\n🏁 Check completed');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Check failed:', error);
  process.exit(1);
}); 