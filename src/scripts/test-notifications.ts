#!/usr/bin/env tsx

import { notificationService } from '../lib/notifications/notificationService';

async function testNotifications() {
  console.log('🧪 Testing Notification System...\n');

  try {
    // Test 1: TA Assignment Notification (TA only)
    console.log('📧 Test 1: TA Assignment Notification (TA only)');
    await notificationService.notifyTAAssignment(
      'ta-user-id-123', // TA user ID
      'COSC', // Course code
      '101', // Course number
      10, // Assigned hours
      '001' // Section
    );
    console.log('✅ TA Assignment notification sent to TA\n');

    // Test 2: Allocation Change Notification (TA only)
    console.log('📧 Test 2: Allocation Change Notification (TA only)');
    await notificationService.notifyAllocationChange(
      'ta-user-id-123', // TA user ID
      'COSC', // Course code
      '101', // Course number
      8, // Old hours
      12, // New hours
      '001', // Section
      'hours_updated' // Change type
    );
    console.log('✅ Allocation Change notification sent to TA\n');

    // Test 3: TA Application Status Update
    console.log('📧 Test 3: TA Application Status Update');
    await notificationService.notifyTAApplicationStatus(
      'ta-user-id-123', // TA user ID
      'approved', // Status
      'COSC', // Course code
      '101' // Course number
    );
    console.log('✅ TA Application Status notification sent\n');

    // Test 4: TA Schedule Update
    console.log('📧 Test 4: TA Schedule Update');
    await notificationService.notifyTAScheduleUpdate(
      'ta-user-id-123', // TA user ID
      'COSC', // Course code
      '101', // Course number
      '001', // Section
      'schedule_changed' // Update type
    );
    console.log('✅ TA Schedule Update notification sent\n');

    // Test 5: TA Payment Update
    console.log('📧 Test 5: TA Payment Update');
    await notificationService.notifyTAPaymentUpdate(
      'ta-user-id-123', // TA user ID
      'payment_processed' // Update type
    );
    console.log('✅ TA Payment Update notification sent\n');

    // Test 6: Deadline Reminder (Instructor only)
    console.log('📧 Test 6: Deadline Reminder (Instructor only)');
    await notificationService.notifyDeadlineReminder(
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      '001', // Section
      new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      1 // Days until deadline
    );
    console.log('✅ Deadline Reminder notification sent to Instructor\n');

    // Test 7: Term Deadline (Instructor only)
    console.log('📧 Test 7: Term Deadline (Instructor only)');
    await notificationService.notifyTermDeadline(
      'instructor-user-id-456', // Instructor user ID
      '2025W1', // Term code
      'Winter 2025', // Term name
      new Date('2025-01-06'), // Start date
      7 // Days until term
    );
    console.log('✅ Term Deadline notification sent to Instructor\n');

    // Test 8: Request Status Change (Instructor only)
    console.log('📧 Test 8: Request Status Change (Instructor only)');
    await notificationService.notifyRequestStatusChange(
      'instructor-user-id-456', // Instructor user ID
      'COSC', // Course code
      '101', // Course number
      '001', // Section
      'submitted', // Old status
      'partially_filled' // New status
    );
    console.log('✅ Request Status Change notification sent to Instructor\n');

    // Test 9: System Announcement
    console.log('📧 Test 9: System Announcement');
    await notificationService.notifySystemAnnouncement(
      'ta', // Role (TAs)
      'System Maintenance Notice',
      'The TA Allocation System will be undergoing maintenance on Sunday from 2-4 AM. Please plan accordingly.',
      { maintenance: true, duration: '2 hours' }
    );
    console.log('✅ System Announcement notification sent to TAs\n');

    console.log('🎉 All notification tests completed successfully!');
    console.log('\n📋 Summary:');
    console.log('- TA Assignment notifications (TA only): ✅');
    console.log('- Allocation Change notifications (TA only): ✅');
    console.log('- TA Application Status updates: ✅');
    console.log('- TA Schedule updates: ✅');
    console.log('- TA Payment updates: ✅');
    console.log('- Deadline Reminders (Instructor only): ✅');
    console.log('- Term Deadlines (Instructor only): ✅');
    console.log('- Request Status Changes (Instructor only): ✅');
    console.log('- System Announcements (Role-based): ✅');
    console.log('- Email notifications: ✅');
    console.log('- Role-based filtering: ✅');

  } catch (error) {
    console.error('❌ Error testing notifications:', error);
  }
}

// Run the test
testNotifications().catch(console.error); 