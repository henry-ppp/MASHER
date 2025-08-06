#!/usr/bin/env ts-node

import { db } from '../db';
import { terms } from '../db/schema/academic';
import { roles } from '../db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';

async function testTermsData() {
  console.log('🧪 Testing Terms Data');
  console.log('====================\n');

  try {
    // 1. Check all terms in database
    console.log('📅 Checking all terms in database...');
    const allTerms = await db.select().from(terms);
    
    console.log(`📋 Total terms found: ${allTerms.length}`);
    
    if (allTerms.length === 0) {
      console.log('❌ No terms found in database! This is the problem.');
      console.log('💡 You need to add terms to the database with start dates.');
      return;
    }

    allTerms.forEach(term => {
      console.log(`  - ${term.code}: ${term.name}`);
      console.log(`    Start: ${term.startDate.toISOString()}`);
      console.log(`    End: ${term.endDate.toISOString()}`);
      console.log('');
    });

    // 2. Check for upcoming terms (within next 30 days)
    console.log('🔍 Checking for upcoming terms (next 30 days)...');
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    console.log(`📅 Current time: ${now.toISOString()}`);
    console.log(`📅 30 days from now: ${thirtyDaysFromNow.toISOString()}`);

    const upcomingTerms = await db
      .select()
      .from(terms)
      .where(
        and(
          gte(terms.startDate, now),
          lte(terms.startDate, thirtyDaysFromNow)
        )
      );

    console.log(`📋 Upcoming terms found: ${upcomingTerms.length}`);

    if (upcomingTerms.length === 0) {
      console.log('❌ No upcoming terms found! This is why notifications aren\'t updating.');
      console.log('💡 You need terms with start dates within the next 30 days.');
      
      // Show the closest future term
      const futureTerms = allTerms.filter(t => t.startDate > now).sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
      if (futureTerms.length > 0) {
        const closest = futureTerms[0];
        const daysUntil = Math.ceil((closest.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
        console.log(`📅 Closest future term: ${closest.code} (${daysUntil} days away)`);
      }
      return;
    }

    upcomingTerms.forEach(term => {
      const daysUntil = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      console.log(`  - ${term.code}: ${term.name} (${daysUntil} days away)`);
    });

    // 3. Check instructor users
    console.log('\n👨‍🏫 Checking instructor users...');
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    
    console.log(`📋 Instructor users found: ${instructorRoles.length}`);
    
    if (instructorRoles.length === 0) {
      console.log('❌ No instructor users found! This is another problem.');
      console.log('💡 You need users with instructor roles in the database.');
      return;
    }

    instructorRoles.forEach(role => {
      console.log(`  - User ID: ${role.userId}`);
    });

    // 4. Test the notification logic
    console.log('\n🔔 Testing notification logic...');
    
    for (const term of upcomingTerms) {
      const daysUntil = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      console.log(`\n📅 Term: ${term.code} (${daysUntil} days away)`);
      
      // Check which reminders should be sent
      const reminderSchedule = [30, 14, 7, 2, 1];
      const applicableReminders = reminderSchedule.filter(day => daysUntil <= day);
      
      console.log(`  📋 Applicable reminders: ${applicableReminders.join(', ')}`);
      
      if (applicableReminders.length > 0) {
        console.log(`  ✅ Should send ${applicableReminders[0]}-day reminder`);
      } else {
        console.log(`  ❌ No reminders applicable (too far in future)`);
      }
    }

    console.log('\n✅ Terms data test completed!');
    
    if (upcomingTerms.length > 0 && instructorRoles.length > 0) {
      console.log('🎉 Everything looks good! Notifications should work.');
    } else {
      console.log('⚠️ Issues found. Please check the database data.');
    }

  } catch (error) {
    console.error('❌ Error testing terms data:', error);
  }
}

// Run the test
testTermsData().catch(console.error); 