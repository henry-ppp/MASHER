#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { terms } from '../db/schema/academic';
import { termReminderHistory } from '../db/schema/notifications';
import { roles } from '../db/schema';
import { eq } from 'drizzle-orm';

async function testEnhancedTermReminders() {
  console.log('🧪 Testing Enhanced Term Reminder System');
  console.log('==========================================\n');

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
      existingHistory.slice(-5).forEach(record => {
        console.log(`  - User ${record.userId}: ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days)`);
      });
    }

    // Test 1: Run the enhanced notification system
    console.log('\n🔔 Test 1: Running enhanced term deadline notifications...');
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
    }

    // Test 2: Test individual user reminder check
    if (instructorRoles.length > 0) {
      const testUserId = instructorRoles[0].userId;
      console.log(`\n🔍 Test 2: Checking term reminders for user ${testUserId}...`);
      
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

    // Test 3: Demonstrate the logic with different scenarios
    console.log('\n📊 Test 3: Demonstrating reminder logic...');
    
    const reminderSchedule = [30, 14, 7, 2, 1];
    console.log('📅 Reminder schedule:', reminderSchedule.join(', '), 'days before term starts');
    
    // Simulate different scenarios
    const scenarios = [
      { daysUntilTerm: 25, lastReminderDays: 30, expected: 'Should send 14-day reminder' },
      { daysUntilTerm: 10, lastReminderDays: 14, expected: 'Should send 7-day reminder' },
      { daysUntilTerm: 5, lastReminderDays: 7, expected: 'Should send 2-day reminder' },
      { daysUntilTerm: 3, lastReminderDays: 7, expected: 'Should send 2-day reminder (catch-up)' },
      { daysUntilTerm: 1, lastReminderDays: 2, expected: 'Should send 1-day reminder' },
    ];

    scenarios.forEach(scenario => {
      console.log(`\n  Scenario: ${scenario.daysUntilTerm} days until term, last reminder at ${scenario.lastReminderDays} days`);
      console.log(`  Expected: ${scenario.expected}`);
      
      // Find the appropriate reminder type
      let shouldSend = false;
      let reminderType = '';
      
      for (const scheduledDays of reminderSchedule) {
        if (scenario.daysUntilTerm <= scheduledDays && scenario.lastReminderDays > scheduledDays) {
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

    console.log('\n✅ Enhanced term reminder system test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing enhanced term reminders:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testEnhancedTermReminders().catch(console.error); 