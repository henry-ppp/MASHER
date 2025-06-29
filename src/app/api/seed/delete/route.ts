import { NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { auditLogs } from '@/db/schema/audit';
import { availabilityBlocks } from '@/db/schema/availability';
import { documents } from '@/db/schema/documents';
import { feedback } from '@/db/schema/feedback';
import { notificationPreferences, notifications } from '@/db/schema/notifications';
import { taAllocations, taApplications, taRequests } from '@/db/schema/taFlow';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';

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
    
    // TA Flow data (most dependent)
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    
    // Availability blocks
    await db.delete(availabilityBlocks);
    
    // Documents
    await db.delete(documents);
    
    // Feedback
    await db.delete(feedback);
    
    // Notifications
    await db.delete(notifications);
    await db.delete(notificationPreferences);
    
    // Audit logs
    await db.delete(auditLogs);
    
    // Academic data
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
    
    // User data (least dependent)
    await db.delete(roles);
    await db.delete(users);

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