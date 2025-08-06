#!/usr/bin/env ts-node

import { db } from '../db';
import { notificationService } from '../lib/notifications/notificationService';
import { terms } from '../db/schema/academic';
import { termReminderHistory } from '../db/schema/notifications';
import { roles, notifications, users } from '../db/schema';
import { eq, and } from 'drizzle-orm';

async function testCompleteIntegration() {
  console.log('🧪 Testing Complete Term Reminder Integration');
  console.log('==============================================\n');

  try {
    // 1. Check database state
    console.log('📊 Database State Analysis:');
    
    // Get all terms
    const allTerms = await db.select().from(terms);
    console.log(`📅 Total terms in database: ${allTerms.length}`);
    
    const now = new Date();
    const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    
    const upcomingTerms = allTerms.filter(term => 
      term.startDate >= now && term.startDate <= thirtyDaysFromNow
    );
    
    console.log(`📅 Terms starting within 30 days: ${upcomingTerms.length}`);
    upcomingTerms.forEach(term => {
      const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      console.log(`  - ${term.code}: ${term.name} (${daysUntilStart} days until start)`);
    });

    // Get all instructor users
    const instructorRoles = await db.select().from(roles).where(eq(roles.role, 'instructor'));
    console.log(`\n👨‍🏫 Total instructor users: ${instructorRoles.length}`);
    
    if (instructorRoles.length > 0) {
      console.log('👨‍🏫 Instructor user IDs:');
      instructorRoles.forEach(role => {
        console.log(`  - ${role.userId}`);
      });
    }

    // Get existing notifications
    const allNotifications = await db.select().from(notifications);
    console.log(`\n📋 Total notifications in database: ${allNotifications.length}`);
    
    const instructorNotifications = allNotifications.filter(n => 
      instructorRoles.some(role => role.userId === n.recipientId)
    );
    console.log(`📋 Notifications for instructors: ${instructorNotifications.length}`);

    // Get existing term reminder history
    const existingHistory = await db.select().from(termReminderHistory);
    console.log(`📋 Existing term reminder history: ${existingHistory.length} records`);

    if (existingHistory.length > 0) {
      console.log('\n📋 Recent term reminder history:');
      existingHistory.slice(-10).forEach(record => {
        console.log(`  - User ${record.userId}: ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days)`);
      });
    }

    // 2. Test the notification system
    console.log('\n🔔 Testing Term Deadline Notification System...');
    
    const beforeNotifications = await db.select().from(notifications);
    const beforeHistory = await db.select().from(termReminderHistory);
    
    await notificationService.createTermDeadlineNotifications();
    
    const afterNotifications = await db.select().from(notifications);
    const afterHistory = await db.select().from(termReminderHistory);
    
    const newNotifications = afterNotifications.length - beforeNotifications.length;
    const newHistory = afterHistory.length - beforeHistory.length;
    
    console.log(`📊 Results:`);
    console.log(`  - New notifications created: ${newNotifications}`);
    console.log(`  - New history records: ${newHistory}`);

    // 3. Analyze the results
    if (newNotifications > 0) {
      console.log('\n🆕 New notifications created:');
      const recentNotifications = afterNotifications.slice(-newNotifications);
      recentNotifications.forEach(notification => {
        console.log(`  - ID: ${notification.id}`);
        console.log(`    Recipient: ${notification.recipientId}`);
        console.log(`    Title: ${notification.title}`);
        console.log(`    Body: ${notification.body}`);
        console.log(`    Created: ${notification.createdAt}`);
        console.log('');
      });
    }

    if (newHistory > 0) {
      console.log('\n🆕 New history records:');
      const recentHistory = afterHistory.slice(-newHistory);
      recentHistory.forEach(record => {
        console.log(`  - User: ${record.userId}`);
        console.log(`    Term: ${record.termCode}`);
        console.log(`    Type: ${record.reminderType}`);
        console.log(`    Days: ${record.daysUntilTerm}`);
        console.log(`    Sent: ${record.sentAt}`);
        console.log('');
      });
    }

    // 4. Test individual user reminder check
    if (instructorRoles.length > 0) {
      const testUserId = instructorRoles[0].userId;
      console.log(`\n🔍 Testing individual user reminder check for user ${testUserId}...`);
      
      const beforeUserHistory = await db
        .select()
        .from(termReminderHistory)
        .where(eq(termReminderHistory.userId, testUserId));
      
      await notificationService.checkAndSendTermRemindersForUser(testUserId);
      
      const afterUserHistory = await db
        .select()
        .from(termReminderHistory)
        .where(eq(termReminderHistory.userId, testUserId));
      
      const newUserHistory = afterUserHistory.length - beforeUserHistory.length;
      console.log(`📊 Individual user results:`);
      console.log(`  - New history records for user ${testUserId}: ${newUserHistory}`);
      
      if (newUserHistory > 0) {
        console.log(`\n🆕 New history for user ${testUserId}:`);
        const userNewHistory = afterUserHistory.slice(-newUserHistory);
        userNewHistory.forEach(record => {
          console.log(`  - Term: ${record.termCode} ${record.reminderType} (${record.daysUntilTerm} days)`);
        });
      }
    }

    // 5. Verify the logic is working correctly
    console.log('\n✅ Logic Verification:');
    
    const reminderSchedule = [30, 14, 7, 2, 1];
    console.log(`📅 Expected reminder schedule: ${reminderSchedule.join(', ')} days`);
    
    const sentDays = afterHistory.map(r => r.daysUntilTerm);
    const uniqueSentDays = [...new Set(sentDays)].sort((a, b) => b - a);
    console.log(`📅 Actual sent days: ${uniqueSentDays.join(', ')} days`);
    
    // Check if all sent reminders are within expected ranges
    const allValid = uniqueSentDays.every(day => {
      return day === 30 || 
             (day >= 15 && day <= 29) || 
             day === 14 || 
             (day >= 8 && day <= 13) || 
             day === 7 || 
             (day >= 3 && day <= 5) || 
             day === 2 || 
             day === 1;
    });
    
    if (allValid) {
      console.log('✅ All sent reminders are within expected ranges');
    } else {
      console.log('❌ Some reminders were sent outside expected ranges');
      const invalidDays = uniqueSentDays.filter(day => {
        return !(day === 30 || 
                (day >= 15 && day <= 29) || 
                day === 14 || 
                (day >= 8 && day <= 13) || 
                day === 7 || 
                (day >= 3 && day <= 5) || 
                day === 2 || 
                day === 1);
      });
      console.log(`❌ Invalid days: ${invalidDays.join(', ')}`);
    }

    // 6. Check notification distribution
    console.log('\n📊 Notification Distribution Analysis:');
    
    const instructorNotificationCounts = new Map<string, number>();
    instructorRoles.forEach(role => {
      const userNotifications = afterNotifications.filter(n => n.recipientId === role.userId);
      instructorNotificationCounts.set(role.userId, userNotifications.length);
    });
    
    console.log('📋 Notifications per instructor:');
    instructorNotificationCounts.forEach((count, userId) => {
      console.log(`  - User ${userId}: ${count} notifications`);
    });
    
    const totalInstructorNotifications = Array.from(instructorNotificationCounts.values()).reduce((sum, count) => sum + count, 0);
    console.log(`📊 Total instructor notifications: ${totalInstructorNotifications}`);
    
    if (instructorRoles.length > 0) {
      const averageNotifications = totalInstructorNotifications / instructorRoles.length;
      console.log(`📊 Average notifications per instructor: ${averageNotifications.toFixed(2)}`);
    }

    console.log('\n✅ Complete integration test completed successfully!');

  } catch (error) {
    console.error('❌ Error testing complete integration:', error);
  } finally {
    await db.end();
  }
}

// Run the test
testCompleteIntegration().catch(console.error); 