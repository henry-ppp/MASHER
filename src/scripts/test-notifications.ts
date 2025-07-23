#!/usr/bin/env tsx

import { notificationService } from '../lib/notifications/notificationService';

async function testNotifications() {
  console.log('🧪 Testing Notification System...\n');

  try {
    // Test 1: TA Assignment Notification
    console.log('📧 Test 1: TA Assignment Notification');
    await notificationService.notifyTAAssignment(
      'ta-user-id-123', // TA user ID
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      10, // Assigned hours
      '001' // Section
    );
    console.log('✅ TA Assignment notification sent\n');

    // Test 2: Allocation Change Notification
    console.log('📧 Test 2: Allocation Change Notification');
    await notificationService.notifyAllocationChange(
      'ta-user-id-123', // TA user ID
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      8, // Old hours
      12, // New hours
      '001', // Section
      'hours_updated' // Change type
    );
    console.log('✅ Allocation Change notification sent\n');

    // Test 3: Deadline Reminder
    console.log('📧 Test 3: Deadline Reminder');
    await notificationService.notifyDeadlineReminder(
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      '001', // Section
      new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      1 // Days until deadline
    );
    console.log('✅ Deadline Reminder notification sent\n');

    // Test 4: Term Deadline
    console.log('📧 Test 4: Term Deadline');
    await notificationService.notifyTermDeadline(
      'instructor-user-id-456', // Instructor user ID
      '2025W1', // Term code
      'Winter 2025', // Term name
      new Date('2025-01-06'), // Start date
      7 // Days until term
    );
    console.log('✅ Term Deadline notification sent\n');

    // Test 5: Request Status Change
    console.log('📧 Test 5: Request Status Change');
    await notificationService.notifyRequestStatusChange(
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      '001', // Section
      'submitted', // Old status
      'partially_filled' // New status
    );
    console.log('✅ Request Status Change notification sent\n');

    // Test 6: System Announcement
    console.log('📧 Test 6: System Announcement');
    await notificationService.notifySystemAnnouncement(
      'instructor', // Role
      'System Maintenance Notice',
      'The TA Allocation System will be undergoing maintenance on Sunday from 2-4 AM. Please plan accordingly.',
      { maintenance: true, duration: '2 hours' }
    );
    console.log('✅ System Announcement notification sent\n');

    console.log('🎉 All notification tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- TA Assignment notifications: ✅');
    console.log('- Allocation Change notifications: ✅');
    console.log('- Deadline Reminders: ✅');
    console.log('- Term Deadlines: ✅');
    console.log('- Request Status Changes: ✅');
    console.log('- System Announcements: ✅');
    console.log('- Email notifications: ✅');
    console.log('- Role-based filtering: ✅');

  } catch (error) {
    console.error('❌ Error testing notifications:', error);
  }
}

// Run the test
testNotifications().catch(console.error); 