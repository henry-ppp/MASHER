import { notificationService } from '../lib/notifications/notificationService';
import { db } from '../db';
import { terms, instructors, courseOfferings } from '../db/schema/academic';
import { eq, and } from 'drizzle-orm';

async function debugTermReminders() {
  console.log('🔍 Debugging term deadline notifications...');
  
  try {
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log('📅 Current time:', now.toISOString());
    console.log('📅 30 days from now:', thirtyDaysFromNow.toISOString());

    // Check all terms
    const allTerms = await db.select().from(terms);
    console.log('📅 All terms in database:', allTerms.length);
    
    for (const term of allTerms) {
      console.log(`  - ${term.code}: ${term.name} (${term.startDate.toISOString()} to ${term.endDate.toISOString()})`);
      
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      const daysUntilEnd = Math.ceil((term.endDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      console.log(`    Days until start: ${daysUntilStart}, Days until end: ${daysUntilEnd}`);
      
      if (term.startDate >= now && term.startDate <= thirtyDaysFromNow) {
        console.log(`    ✅ This term is within the 30-day window!`);
        
        // Check for instructors in this term
        const instructorsForTerm = await db
          .select({
            instructorId: instructors.userId,
            instructorName: instructors.name,
            courseOfferingId: instructors.courseOfferingId,
          })
          .from(instructors)
          .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
          .where(eq(courseOfferings.termId, term.id));

        console.log(`    👨‍🏫 Found ${instructorsForTerm.length} instructors for this term`);
        
        for (const instructor of instructorsForTerm) {
          console.log(`      - ${instructor.instructorName} (ID: ${instructor.instructorId})`);
        }
      } else {
        console.log(`    ❌ This term is outside the 30-day window`);
      }
    }

    // Check if there are any instructors at all
    const allInstructors = await db.select().from(instructors);
    console.log('👨‍🏫 Total instructors in database:', allInstructors.length);
    
    // Check if there are any course offerings at all
    const allOfferings = await db.select().from(courseOfferings);
    console.log('📚 Total course offerings in database:', allOfferings.length);

    // Now try to trigger notifications
    console.log('\n🔔 Attempting to trigger term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();
    
    console.log('✅ Debug completed');
  } catch (error) {
    console.error('❌ Error during debug:', error);
    console.error('Error details:', error);
  }
}

// Run the debug
debugTermReminders().then(() => {
  console.log('🏁 Debug script finished');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Debug script failed:', error);
  process.exit(1);
}); 