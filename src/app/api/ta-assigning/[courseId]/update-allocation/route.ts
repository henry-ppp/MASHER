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
    const { applicantId, offeringId, newHours } = body;

    if (!applicantId || !offeringId || newHours === undefined) {
      return NextResponse.json(
        { error: 'Missing required fields: applicantId, offeringId, newHours' },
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

    // Store old hours for notification
    const oldHours = allocation.assignedHours;

    // Update the allocation with new hours
    const [updatedAllocation] = await db
      .update(schema.taAllocations)
      .set({
        assignedHours: newHours,
        updatedAt: new Date(),
      })
      .where(eq(schema.taAllocations.id, allocation.id))
      .returning();

    // Update the TA request total hours
    const totalAllocations = await db
      .select({
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
      })
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .where(eq(schema.taApplications.requestId, taRequest.id));

    const totalHours = totalAllocations.reduce((sum, a) => sum + (a.assignedHours || 0), 0);

    await db
      .update(schema.taRequests)
      .set({
        totalHours: totalHours,
        updatedAt: new Date(),
      })
      .where(eq(schema.taRequests.id, taRequest.id));

    // Get course and TA information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });

    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.id, applicantId),
    });

    // Trigger notification for allocation change
    if (course && taUser) {
      try {
        await notificationService.notifyAllocationChange(
          taUser.id, // TA user ID
          course.subject, // Course code
          course.number, // Course number
          oldHours, // Old hours
          newHours, // New hours
          offering.section, // Section
          'hours_updated' // Change type
        );
        console.log('✅ TA allocation update notification sent');
      } catch (error) {
        console.error('Failed to send TA allocation update notification:', error);
        // Don't fail the update if notification fails
      }
    }

    return NextResponse.json({
      message: 'TA allocation updated successfully',
      allocation: updatedAllocation,
      oldHours,
      newHours,
    });

  } catch (error) {
    console.error('Error updating TA allocation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 