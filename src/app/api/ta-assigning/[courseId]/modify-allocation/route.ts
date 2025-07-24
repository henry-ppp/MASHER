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
    const { applicantId, offeringId, action, data } = body;

    if (!applicantId || !offeringId || !action) {
      return NextResponse.json(
        { error: 'Missing required fields: applicantId, offeringId, action' },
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

    // Get course and TA information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });

    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.id, applicantId),
    });

    if (!course || !taUser) {
      return NextResponse.json(
        { error: 'Course or TA user not found' },
        { status: 404 }
      );
    }

    let updatedAllocation = allocation;
    let notificationType = '';
    let oldValue: any = null;
    let newValue: any = null;

    // Handle different actions
    switch (action) {
      case 'update_hours':
        if (data?.newHours === undefined) {
          return NextResponse.json(
            { error: 'Missing newHours in data' },
            { status: 400 }
          );
        }
        
        oldValue = allocation.assignedHours;
        newValue = data.newHours;
        notificationType = 'hours_updated';

        // Update allocation hours
        const [hoursUpdated] = await db
          .update(schema.taAllocations)
          .set({
            assignedHours: newValue,
          })
          .where(eq(schema.taAllocations.id, allocation.id))
          .returning();
        
        updatedAllocation = hoursUpdated;

        // Update TA request total hours
        const totalAllocations = await db
          .select({
            assignedHours: schema.taAllocations.assignedHours,
          })
          .from(schema.taAllocations)
          .where(eq(schema.taAllocations.requestId, taRequest.id));

        const totalHours = totalAllocations.reduce((sum, a) => sum + (a.assignedHours || 0), 0);

        await db
          .update(schema.taRequests)
          .set({
            totalHours: totalHours,
          })
          .where(eq(schema.taRequests.id, taRequest.id));
        break;

      case 'update_status':
        if (!data?.newStatus) {
          return NextResponse.json(
            { error: 'Missing newStatus in data' },
            { status: 400 }
          );
        }

        const validStatuses = ['pending', 'accepted', 'rejected', 'cancelled'];
        if (!validStatuses.includes(data.newStatus)) {
          return NextResponse.json(
            { error: 'Invalid status. Must be one of: pending, accepted, rejected, cancelled' },
            { status: 400 }
          );
        }

        oldValue = allocation.status;
        newValue = data.newStatus;
        notificationType = 'status_changed';

        // Update allocation status
        const [statusUpdated] = await db
          .update(schema.taAllocations)
          .set({
            status: newValue,
          })
          .where(eq(schema.taAllocations.id, allocation.id))
          .returning();
        
        updatedAllocation = statusUpdated;

        // Update application status to match
        await db
          .update(schema.taApplications)
          .set({
            status: newValue === 'accepted' ? 'offered' : newValue,
          })
          .where(eq(schema.taApplications.id, courseApplication.id));
        break;

      case 'remove':
        oldValue = allocation.assignedHours;
        newValue = 0;
        notificationType = 'removed';

        // Mark allocation as pending (removed)
        const [removedAllocation] = await db
          .update(schema.taAllocations)
          .set({
            status: 'pending',
            assignedHours: 0,
          })
          .where(eq(schema.taAllocations.id, allocation.id))
          .returning();
        
        updatedAllocation = removedAllocation;

        // Update application status
        await db
          .update(schema.taApplications)
          .set({
            status: 'pending',
          })
          .where(eq(schema.taApplications.id, courseApplication.id));

        // Update TA request
        const currentAllocations = await db
          .select({
            allocationStatus: schema.taAllocations.status,
          })
          .from(schema.taAllocations)
          .where(eq(schema.taAllocations.requestId, taRequest.id));

        const acceptedAllocations = currentAllocations.filter(a => a.allocationStatus === 'accepted');
        const newAcceptedCount = acceptedAllocations.length;
        
        let newRequestStatus = taRequest.status;
        if (newAcceptedCount === 0) {
          newRequestStatus = 'submitted';
        } else if (newAcceptedCount < taRequest.numberOfTAs - 1) {
          newRequestStatus = 'partially_filled';
        }

        await db
          .update(schema.taRequests)
          .set({
            numberOfTAs: Math.max(0, taRequest.numberOfTAs - 1),
            totalHours: Math.max(0, taRequest.totalHours - oldValue),
            status: newRequestStatus,
          })
          .where(eq(schema.taRequests.id, taRequest.id));
        break;

      default:
        return NextResponse.json(
          { error: 'Invalid action. Must be one of: update_hours, update_status, remove' },
          { status: 400 }
        );
    }

    // Send notification
    try {
      await notificationService.notifyAllocationChange(
        taUser.id,
        course.subject,
        course.number,
        oldValue,
        newValue,
        offering.section,
        notificationType as 'hours_updated' | 'status_changed' | 'removed'
      );
      console.log(`✅ TA ${action} notification sent`);
    } catch (error) {
      console.error(`Failed to send TA ${action} notification:`, error);
      // Don't fail the operation if notification fails
    }

    return NextResponse.json({
      message: `TA allocation ${action} successful`,
      allocation: updatedAllocation,
      oldValue,
      newValue,
      action,
    });

  } catch (error) {
    console.error('Error modifying TA allocation:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 