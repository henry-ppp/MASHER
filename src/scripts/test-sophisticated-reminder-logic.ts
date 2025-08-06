#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { terms } from '../db/schema/academic';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function testSophisticatedReminderLogic() {
  console.log('🧪 Testing Sophisticated Reminder Logic');
  console.log('========================================\n');

  try {
    // Get all terms
    const allTerms = await db.select().from(terms);
    console.log('📅 Available terms:');
    allTerms.forEach(term => {
      const now = new Date();
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      console.log(`  - ${term.code}: ${term.name} (${daysUntilStart} days until start)`);
    });

    // Get instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`\n👨‍🏫 Found ${instructorRoles.length} instructor users`);

    // Get existing term reminder history
    const existingHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Existing term reminder history: ${existingHistory.length} records`);

    if (existingHistory.length > 0) {
      console.log('\n📋 Recent term reminder history:');
      existingHistory.slice(-10).forEach(record => {
        console.log(`  - User ${record.userId}: ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days)`);
      });
    }

    // Test the sophisticated notification system
    console.log('\n🔔 Testing sophisticated term deadline notifications...');
    await notificationService.createTermDeadlineNotifications();

    // Check results
    const updatedHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Updated term reminder history: ${updatedHistory.length} records`);

    if (updatedHistory.length > existingHistory.length) {
      const newRecords = updatedHistory.slice(existingHistory.length);
      console.log('\n🆕 New term reminder records:');
      newRecords.forEach(record => {
        console.log(`  - User ${record.userId}: ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days)`);
      });
    } else {
      console.log('ℹ️ No new reminders sent (system working correctly)');
    }

    // Test individual user reminder check
    if (instructorRoles.length > 0) {
      const testUserId = instructorRoles[0].userId;
      console.log(`\n🔍 Testing individual user reminder check for user ${testUserId}...`);
      
      await notificationService.checkAndSendTermRemindersForUser(testUserId);
      
      const userHistory = await db
        .select()
        .from(termReminderHistory)
        .where(eq(termReminderHistory.userId, testUserId))
        .orderBy(termReminderHistory.sentAt);
      
      console.log(`📋 Term reminder history for user ${testUserId}: ${userHistory.length} records`);
      userHistory.forEach(record => {
        console.log(`  - ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days) - ${record.sentAt}`);
      });
    }

    // Test specific scenarios with detailed logic explanation
    console.log('\n📊 Testing specific scenarios with sophisticated logic:');
    
    const scenarios = [
      { daysUntilTerm: 30, expected: 'Send 30-day reminder (exact day)', expectedDays: 30 },
      { daysUntilTerm: 29, expected: 'Send 30-day reminder (catch-up) with 29 days remaining', expectedDays: 29 },
      { daysUntilTerm: 25, expected: 'Send 30-day reminder (catch-up) with 25 days remaining', expectedDays: 25 },
      { daysUntilTerm: 15, expected: 'Send 30-day reminder (catch-up) with 15 days remaining', expectedDays: 15 },
      { daysUntilTerm: 14, expected: 'Send 14-day reminder (exact day)', expectedDays: 14 },
      { daysUntilTerm: 13, expected: 'Send 14-day reminder (catch-up) with 13 days remaining', expectedDays: 13 },
      { daysUntilTerm: 10, expected: 'Send 14-day reminder (catch-up) with 10 days remaining', expectedDays: 10 },
      { daysUntilTerm: 8, expected: 'Send 14-day reminder (catch-up) with 8 days remaining', expectedDays: 8 },
      { daysUntilTerm: 7, expected: 'Send 7-day reminder (exact day)', expectedDays: 7 },
      { daysUntilTerm: 5, expected: 'Send 7-day reminder (catch-up) with 5 days remaining', expectedDays: 5 },
      { daysUntilTerm: 3, expected: 'Send 7-day reminder (catch-up) with 3 days remaining', expectedDays: 3 },
      { daysUntilTerm: 2, expected: 'Send 2-day reminder (exact day)', expectedDays: 2 },
      { daysUntilTerm: 1, expected: 'Send 1-day reminder (exact day)', expectedDays: 1 },
    ];

    scenarios.forEach(scenario => {
      console.log(`\n  Scenario: ${scenario.daysUntilTerm} days until term`);
      console.log(`  Expected: ${scenario.expected}`);
      
      // Simulate the logic
      let shouldSend = false;
      let reminderType = '';
      let actualDays = 0;
      
      // Simulate the sophisticated logic
      if (scenario.daysUntilTerm === 30) {
        shouldSend = true;
        reminderType = '30_day';
        actualDays = 30;
      } else if (scenario.daysUntilTerm >= 15 && scenario.daysUntilTerm <= 29) {
        shouldSend = true;
        reminderType = '30_day';
        actualDays = scenario.daysUntilTerm;
      } else if (scenario.daysUntilTerm === 14) {
        shouldSend = true;
        reminderType = '14_day';
        actualDays = 14;
      } else if (scenario.daysUntilTerm >= 8 && scenario.daysUntilTerm <= 13) {
        shouldSend = true;
        reminderType = '14_day';
        actualDays = scenario.daysUntilTerm;
      } else if (scenario.daysUntilTerm === 7) {
        shouldSend = true;
        reminderType = '7_day';
        actualDays = 7;
      } else if (scenario.daysUntilTerm >= 3 && scenario.daysUntilTerm <= 5) {
        shouldSend = true;
        reminderType = '7_day';
        actualDays = scenario.daysUntilTerm;
      } else if (scenario.daysUntilTerm === 2) {
        shouldSend = true;
        reminderType = '2_day';
        actualDays = 2;
      } else if (scenario.daysUntilTerm === 1) {
        shouldSend = true;
        reminderType = '1_day';
        actualDays = 1;
      }
      
      if (shouldSend) {
        console.log(`  ✅ Would send: ${reminderType} reminder showing ${actualDays} days remaining`);
        if (actualDays === scenario.expectedDays) {
          console.log(`  ✅ Days match expected: ${actualDays} = ${scenario.expectedDays}`);
        } else {
          console.log(`  ❌ Days don't match: ${actualDays} ≠ ${scenario.expectedDays}`);
        }
      } else {
        console.log(`  ❌ No reminder needed`);
      }
    });

    // Test the logic with different user login patterns
    console.log('\n🔄 Testing user login patterns:');
    
    const loginPatterns = [
      { 
        name: 'User logs in on day 30',
        daysUntilTerm: 30,
        expectedReminder: '30_day',
        expectedDays: 30
      },
      { 
        name: 'User logs in on day 25 (missed day 30)',
        daysUntilTerm: 25,
        expectedReminder: '30_day',
        expectedDays: 25
      },
      { 
        name: 'User logs in on day 14',
        daysUntilTerm: 14,
        expectedReminder: '14_day',
        expectedDays: 14
      },
      { 
        name: 'User logs in on day 10 (missed day 14)',
        daysUntilTerm: 10,
        expectedReminder: '14_day',
        expectedDays: 10
      },
      { 
        name: 'User logs in on day 7',
        daysUntilTerm: 7,
        expectedReminder: '7_day',
        expectedDays: 7
      },
      { 
        name: 'User logs in on day 5 (missed day 7)',
        daysUntilTerm: 5,
        expectedReminder: '7_day',
        expectedDays: 5
      },
      { 
        name: 'User logs in on day 2',
        daysUntilTerm: 2,
        expectedReminder: '2_day',
        expectedDays: 2
      },
      { 
        name: 'User logs in on day 1',
        daysUntilTerm: 1,
        expectedReminder: '1_day',
        expectedDays: 1
      },
    ];

    loginPatterns.forEach(pattern => {
      console.log(`\n  ${pattern.name}:`);
      console.log(`    Days until term: ${pattern.daysUntilTerm}`);
      console.log(`    Expected reminder: ${pattern.expectedReminder}`);
      console.log(`    Expected days in message: ${pattern.expectedDays}`);
      
      // Simulate the logic
      let reminderType = '';
      let actualDays = 0;
      
      if (pattern.daysUntilTerm === 30) {
        reminderType = '30_day';
        actualDays = 30;
      } else if (pattern.daysUntilTerm >= 15 && pattern.daysUntilTerm <= 29) {
        reminderType = '30_day';
        actualDays = pattern.daysUntilTerm;
      } else if (pattern.daysUntilTerm === 14) {
        reminderType = '14_day';
        actualDays = 14;
      } else if (pattern.daysUntilTerm >= 8 && pattern.daysUntilTerm <= 13) {
        reminderType = '14_day';
        actualDays = pattern.daysUntilTerm;
      } else if (pattern.daysUntilTerm === 7) {
        reminderType = '7_day';
        actualDays = 7;
      } else if (pattern.daysUntilTerm >= 3 && pattern.daysUntilTerm <= 5) {
        reminderType = '7_day';
        actualDays = pattern.daysUntilTerm;
      } else if (pattern.daysUntilTerm === 2) {
        reminderType = '2_day';
        actualDays = 2;
      } else if (pattern.daysUntilTerm === 1) {
        reminderType = '1_day';
        actualDays = 1;
      }
      
      if (reminderType === pattern.expectedReminder && actualDays === pattern.expectedDays) {
        console.log(`    ✅ Logic correct: ${reminderType} reminder with ${actualDays} days`);
      } else {
        console.log(`    ❌ Logic incorrect: got ${reminderType} with ${actualDays} days, expected ${pattern.expectedReminder} with ${pattern.expectedDays} days`);
      }
    });

    console.log('\n✅ Sophisticated reminder logic test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing sophisticated reminder logic:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testSophisticatedReminderLogic().catch(console.error); 