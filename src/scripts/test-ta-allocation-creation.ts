import { db, schema } from '../db';
import { eq, and } from 'drizzle-orm';
import { notificationService } from '../lib/notifications/notificationService';

async function testTAAllocationCreation() {
  try {
    console.log('🧪 Testing TA Allocation Creation and Notifications...\n');

    // 1. Check existing TA allocations
    console.log('📊 Current TA Allocations:');
    const allocations = await db
      .select({
        id: schema.taAllocations.id,
        applicationId: schema.taAllocations.applicationId,
        requestId: schema.taAllocations.requestId,
        dutyName: schema.taAllocations.dutyName,
        assignedHours: schema.taAllocations.assignedHours,
        status: schema.taAllocations.status,
        assignedBy: schema.taAllocations.assignedBy,
        assignedAt: schema.taAllocations.assignedAt,
      })
      .from(schema.taAllocations);

    console.log(`Found ${allocations.length} allocations:`);
    allocations.forEach((allocation, index) => {
      console.log(`  ${index + 1}. ID: ${allocation.id}`);
      console.log(`     Application ID: ${allocation.applicationId}`);
      console.log(`     Request ID: ${allocation.requestId}`);
      console.log(`     Duty: ${allocation.dutyName || 'NULL'}`);
      console.log(`     Hours: ${allocation.assignedHours}`);
      console.log(`     Status: ${allocation.status}`);
      console.log(`     Assigned By: ${allocation.assignedBy}`);
      console.log(`     Assigned At: ${allocation.assignedAt}`);
      console.log('');
    });

    // 2. Check TA Applications
    console.log('📋 Current TA Applications:');
    const applications = await db
      .select({
        id: schema.taApplications.id,
        applicantId: schema.taApplications.applicantId,
        status: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
      })
      .from(schema.taApplications);

    console.log(`Found ${applications.length} applications:`);
    applications.forEach((app, index) => {
      console.log(`  ${index + 1}. ID: ${app.id}`);
      console.log(`     Applicant ID: ${app.applicantId}`);
      console.log(`     Status: ${app.status}`);
      console.log(`     Applied At: ${app.appliedAt}`);
      console.log('');
    });

    // 3. Check TA Requests
    console.log('📝 Current TA Requests:');
    const requests = await db
      .select({
        id: schema.taRequests.id,
        offeringId: schema.taRequests.offeringId,
        status: schema.taRequests.status,
        numberOfTAs: schema.taRequests.numberOfTAs,
        totalHours: schema.taRequests.totalHours,
        requestedAt: schema.taRequests.requestedAt,
      })
      .from(schema.taRequests);

    console.log(`Found ${requests.length} requests:`);
    requests.forEach((request, index) => {
      console.log(`  ${index + 1}. ID: ${request.id}`);
      console.log(`     Offering ID: ${request.offeringId}`);
      console.log(`     Status: ${request.status}`);
      console.log(`     Number of TAs: ${request.numberOfTAs}`);
      console.log(`     Total Hours: ${request.totalHours}`);
      console.log(`     Requested At: ${request.requestedAt}`);
      console.log('');
    });

    // 4. Check Notifications
    console.log('🔔 Current Notifications:');
    const notifications = await db
      .select({
        id: schema.notifications.id,
        recipientId: schema.notifications.recipientId,
        title: schema.notifications.title,
        body: schema.notifications.body,
        channel: schema.notifications.channel,
        isRead: schema.notifications.isRead,
        createdAt: schema.notifications.createdAt,
      })
      .from(schema.notifications)
      .orderBy(schema.notifications.createdAt);

    console.log(`Found ${notifications.length} notifications:`);
    notifications.forEach((notification, index) => {
      console.log(`  ${index + 1}. ID: ${notification.id}`);
      console.log(`     Recipient: ${notification.recipientId}`);
      console.log(`     Title: ${notification.title}`);
      console.log(`     Body: ${notification.body}`);
      console.log(`     Channel: ${notification.channel}`);
      console.log(`     Read: ${notification.isRead}`);
      console.log(`     Created: ${notification.createdAt}`);
      console.log('');
    });

    // 5. Test notification creation
    console.log('🧪 Testing Notification Creation...');
    
    // Find a TA user
    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.ubcEmail, 'ta1@ubc.ca'),
    });

    if (taUser) {
      console.log(`Found TA user: ${taUser.ubcEmail}`);
      
      // Test allocation change notification
      try {
        await notificationService.notifyAllocationChange(
          taUser.id,
          'COSC',
          '101',
          10,
          15,
          'L01',
          'hours_updated'
        );
        console.log('✅ Allocation change notification created successfully');
      } catch (error) {
        console.error('❌ Failed to create allocation change notification:', error);
      }
    } else {
      console.log('⚠️ No TA user found for testing');
    }

    console.log('\n✅ Test completed successfully!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    // Close database connection
    process.exit(0);
  }
}

// Run the test
testTAAllocationCreation(); 