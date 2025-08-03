import { notificationService } from '../lib/notifications/notificationService';
import { db } from '../db';
import { terms, instructors, courseOfferings } from '../db/schema/academic';
import { eq, and } from 'drizzle-orm';

async function testTermReminders() {
  console.log('🧪 Testing term deadline notifications manually...');
  
  try {
    // First, let's check what terms exist in the database
    const allTerms = await db.select().from(terms);
    console.log('📅 All terms in database:', allTerms.map(t => ({
      id: t.id,
      code: t.code,
      name: t.name,
      startDate: t.startDate,
      endDate: t.endDate
    })));

    // Check if there are any instructors
    const allInstructors = await db.select().from(instructors);
    console.log('👨‍🏫 All instructors in database:', allInstructors.length);

    // Check if there are any course offerings
    const allOfferings = await db.select().from(courseOfferings);
    console.log('📚 All course offerings in database:', allOfferings.length);

    // Now trigger the term deadline notifications
    console.log('🔔 Triggering term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();
    
    console.log('✅ Term deadline notifications test completed successfully');
  } catch (error) {
    console.error('❌ Error testing term deadline notifications:', error);
    console.error('Error details:', error);
  }
}

// Run the test
testTermReminders().then(() => {
  console.log('🏁 Test script finished');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test script failed:', error);
  process.exit(1);
}); 