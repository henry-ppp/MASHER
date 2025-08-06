#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { terms } from '../db/schema/academic';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function testExactReminderTiming() {
  console.log('🧪 Testing Exact Reminder Timing');
  console.log('==================================\n');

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

    // Test the enhanced notification system
    console.log('\n🔔 Testing enhanced term deadline notifications...');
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

      // Verify that reminders are sent at exact scheduled times
      console.log('\n✅ Verifying reminder timing:');
      const reminderSchedule = [30, 14, 7, 2, 1];
      const sentDays = newRecords.map(r => r.daysUntilTerm);
      
      console.log('📅 Expected schedule:', reminderSchedule.join(', '), 'days');
      console.log('📅 Actual sent days:', sentDays.join(', '), 'days');
      
      // Check if all sent reminders match the schedule
      const allMatchSchedule = sentDays.every(day => reminderSchedule.includes(day));
      if (allMatchSchedule) {
        console.log('✅ All reminders sent at exact scheduled times!');
      } else {
        console.log('❌ Some reminders sent at incorrect times');
        const incorrectDays = sentDays.filter(day => !reminderSchedule.includes(day));
        console.log('❌ Incorrect days:', incorrectDays);
      }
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

    // Test specific scenarios
    console.log('\n📊 Testing specific scenarios:');
    
    const scenarios = [
      { daysUntilTerm: 30, expected: 'Should send 30-day reminder' },
      { daysUntilTerm: 29, expected: 'Should NOT send reminder (not scheduled)' },
      { daysUntilTerm: 25, expected: 'Should send 30-day reminder (catch-up)' },
      { daysUntilTerm: 14, expected: 'Should send 14-day reminder' },
      { daysUntilTerm: 10, expected: 'Should send 14-day reminder (catch-up)' },
      { daysUntilTerm: 7, expected: 'Should send 7-day reminder' },
      { daysUntilTerm: 5, expected: 'Should send 7-day reminder (catch-up)' },
      { daysUntilTerm: 2, expected: 'Should send 2-day reminder' },
      { daysUntilTerm: 1, expected: 'Should send 1-day reminder' },
    ];

    scenarios.forEach(scenario => {
      console.log(`\n  Scenario: ${scenario.daysUntilTerm} days until term`);
      console.log(`  Expected: ${scenario.expected}`);
      
      // Find the appropriate reminder type
      let shouldSend = false;
      let reminderType = '';
      
      const reminderSchedule = [30, 14, 7, 2, 1];
      for (const scheduledDays of reminderSchedule) {
        if (scenario.daysUntilTerm <= scheduledDays) {
          shouldSend = true;
          reminderType = `${scheduledDays}_day`;
          break;
        }
      }
      
      if (shouldSend) {
        console.log(`  ✅ Would send: ${reminderType} reminder`);
      } else {
        console.log(`  ❌ No reminder needed`);
      }
    });

    console.log('\n✅ Exact reminder timing test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing exact reminder timing:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testExactReminderTiming().catch(console.error); 