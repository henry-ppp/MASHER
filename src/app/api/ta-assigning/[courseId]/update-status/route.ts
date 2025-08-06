import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '../../../../../lib/notifications/notificationService';

export async function PUT(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    const { courseId } = params;
    const body = await request.json();
    const { applicantId, offeringId, newStatus } = body;

    if (!applicantId || !offeringId || !newStatus) {
      return NextResponse.json(
        { error: 'Missing required fields: applicantId, offeringId, newStatus' },
        { status: 400 }
      );
    }

    // Validate status
    const validStatuses = ['pending', 'accepted', 'rejected', 'cancelled'];
    if (!validStatuses.includes(newStatus)) {
      return NextResponse.json(
        { error: 'Invalid status. Must be one of: pending, accepted, rejected, cancelled' },
        { status: 400 }
      );
    }

    // Verify the course offering exists and belongs to the course
    const offering = await db.query.courseOfferings.findFirst({
      where: and(
        eq(schema.courseOfferings.id, offeringId),
        eq(schema.courseOfferings.courseId, courseId)
      ),
    });

    if (!offering) {
      return NextResponse.json(
        { error: 'Course offering not found' },
        { status: 404 }
      );
    }

    // Find the TA request for this offering
    const taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offeringId),
    });

    if (!taRequest) {
      return NextResponse.json(
        { error: 'No TA request found for this course' },
        { status: 404 }
      );
    }

    // Find the course-specific application for this applicant
    const courseApplication = await db.query.taApplications.findFirst({
      where: and(
        eq(schema.taApplications.requestId, taRequest.id),
        eq(schema.taApplications.applicantId, applicantId)
      ),
    });

    if (!courseApplication) {
      return NextResponse.json(
        { error: 'TA assignment not found for this course' },
        { status: 404 }
      );
    }

    // Find the allocation
    const allocation = await db.query.taAllocations.findFirst({
      where: eq(schema.taAllocations.applicationId, courseApplication.id),
    });

    if (!allocation) {
      return NextResponse.json(
        { error: 'TA allocation not found' },
        { status: 404 }
      );
    }

    // Store old status for notification
    const oldStatus = allocation.status;

    // Update the allocation status
    const [updatedAllocation] = await db
      .update(schema.taAllocations)
      .set({
        status: newStatus,
      })
      .where(eq(schema.taAllocations.id, allocation.id))
      .returning();

    // Update the application status to match
    await db
      .update(schema.taApplications)
      .set({
        status: newStatus === 'accepted' ? 'offered' : newStatus,
      })
      .where(eq(schema.taApplications.id, courseApplication.id));

    // Get course and TA information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });

    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.id, applicantId),
    });

    // Trigger notification for status change
    if (course && taUser) {
      try {
        await notificationService.notifyAllocationChange(
          taUser.id, // TA user ID
          course.subject, // Course code
          course.number, // Course number
          allocation.assignedHours, // Current hours
          allocation.assignedHours, // Same hours (status change only)
          offering.section, // Section
          'status_changed' // Change type
        );
        console.log('✅ TA status change notification sent');
      } catch (error) {
        console.error('Failed to send TA status change notification:', error);
        // Don't fail the update if notification fails
      }
    }

    return NextResponse.json({
      message: 'TA allocation status updated successfully',
      allocation: updatedAllocation,
      oldStatus,
      newStatus,
    });

  } catch (error) {
    console.error('Error updating TA allocation status:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 