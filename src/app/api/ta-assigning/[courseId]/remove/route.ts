import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '../../../../../lib/notifications/notificationService';

export async function DELETE(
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
    const { searchParams } = new URL(request.url);
    const applicantId = searchParams.get('applicantId');
    const offeringId = searchParams.get('offeringId');

    if (!applicantId || !offeringId) {
      return NextResponse.json(
        { error: 'Missing required parameters: applicantId, offeringId' },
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

    // Find the course-specific application and allocation for this applicant and course
    const courseApplicationAndAllocation = await db
      .select({
        application: schema.taApplications,
        allocation: schema.taAllocations,
      })
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .where(
        and(
          eq(schema.taApplications.applicantId, applicantId),
          eq(schema.taAllocations.requestId, taRequest.id)
        )
      );

    if (courseApplicationAndAllocation.length === 0) {
      return NextResponse.json(
        { error: 'TA assignment not found for this course' },
        { status: 404 }
      );
    }

    const { application: courseApplication, allocation } = courseApplicationAndAllocation[0];

    // Get current allocation count BEFORE updating
    const currentAllocations = await db
      .select({
        allocationStatus: schema.taAllocations.status,
      })
      .from(schema.taAllocations)
      .where(eq(schema.taAllocations.requestId, taRequest.id));

    const acceptedAllocations = currentAllocations.filter(a => a.allocationStatus === 'accepted');
    const currentAcceptedCount = acceptedAllocations.length;
    
    // Find and update the allocation status instead of deleting
    if (allocation) {
      await db
        .update(schema.taAllocations)
        .set({ status: 'pending' }) // Mark as unassigned
        .where(eq(schema.taAllocations.id, allocation.id));
    }

    // Update the course-specific application status instead of deleting
    await db
      .update(schema.taApplications)
      .set({ status: 'pending' }) // Mark as unassigned
      .where(eq(schema.taApplications.id, courseApplication.id));

    // Update the TA request to decrement numberOfTAs
    let newRequestStatus = taRequest.status;
    const newAcceptedCount = allocation ? currentAcceptedCount - 1 : currentAcceptedCount;
    
    if (newAcceptedCount === 0) {
      newRequestStatus = 'submitted';
    } else if (newAcceptedCount < taRequest.numberOfTAs - 1) {
      newRequestStatus = 'partially_filled';
    }

    await db
      .update(schema.taRequests)
      .set({
        numberOfTAs: Math.max(0, taRequest.numberOfTAs - 1),
        totalHours: Math.max(0, taRequest.totalHours - (allocation?.assignedHours || 0)),
        status: newRequestStatus,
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

    // Trigger notification for TA removal
    if (course && taUser && allocation) {
      try {
        await notificationService.notifyAllocationChange(
          taUser.id, // TA user ID
          course.subject, // Course code
          course.number, // Course number
          allocation.assignedHours, // Old hours
          0, // New hours (removed = 0)
          offering.section, // Section
          'removed' // Change type
        );
        console.log('✅ TA removal notification sent');
      } catch (error) {
        console.error('Failed to send TA removal notification:', error);
        // Don't fail the removal if notification fails
      }
    }

    return NextResponse.json({
      message: 'TA removed successfully',
      requestStatus: newRequestStatus,
    });

  } catch (error) {
    console.error('Error removing TA:', error);
    
    // Log more details for debugging
    if (error instanceof Error) {
      console.error('Error message:', error.message);
      console.error('Error stack:', error.stack);
    }
    
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 