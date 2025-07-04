import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { auditLogs } from '@/db/schema/audit';
import { availabilityBlocks } from '@/db/schema/availability';
import { documents } from '@/db/schema/documents';
import { feedback } from '@/db/schema/feedback';
import { notificationPreferences, notifications } from '@/db/schema/notifications';
import { taAllocations, taApplications, taRequests } from '@/db/schema/taFlow';
import { courseMeetings, courseOfferings, courses, terms, instructors, termSchedulers } from '@/db/schema/academic';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete all data in reverse dependency order to avoid foreign key constraint violations
    // Start with the most dependent tables first
    
    console.log('Starting deletion process...');
    
    // TA Flow data (most dependent)
    console.log('Deleting TA allocations...');
    await db.delete(taAllocations);
    
    console.log('Deleting TA applications...');
    await db.delete(taApplications);
    
    console.log('Deleting TA requests...');
    await db.delete(taRequests);
    
    // Instructor assignments
    console.log('Deleting instructor assignments...');
    await db.delete(instructors);
    
    // Availability blocks
    console.log('Deleting availability blocks...');
    await db.delete(availabilityBlocks);
    
    // Documents
    console.log('Deleting documents...');
    await db.delete(documents);
    
    // Feedback
    console.log('Deleting feedback...');
    await db.delete(feedback);
    
    // Notifications
    console.log('Deleting notifications...');
    await db.delete(notifications);
    await db.delete(notificationPreferences);
    
    // Audit logs
    console.log('Deleting audit logs...');
    await db.delete(auditLogs);
    
    // Academic data
    console.log('Deleting course meetings...');
    await db.delete(courseMeetings);
    
    console.log('Deleting course offerings...');
    await db.delete(courseOfferings);
    
    console.log('Deleting term schedulers...');
    await db.delete(termSchedulers);
    
    console.log('Deleting courses...');
    await db.delete(courses);
    
    console.log('Deleting terms...');
    await db.delete(terms);
    
    // User data (least dependent)
    console.log('Deleting roles...');
    await db.delete(roles);
    
    console.log('Deleting users...');
    await db.delete(users);

    console.log('Deletion completed successfully');
    return NextResponse.json({
      message: 'Successfully deleted all seeded data',
      count: 0,
    });
  } catch (error) {
    console.error('Error deleting all data:', error);
    return NextResponse.json(
      { error: `Failed to delete all data: ${error}` },
      { status: 500 }
    );
  }
}