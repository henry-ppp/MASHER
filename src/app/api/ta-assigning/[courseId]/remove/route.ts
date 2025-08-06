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

    console.log('🔍 Remove API called with:', { courseId, applicantId, offeringId });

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

    // Find the allocation for this applicant and request
    const allocation = await db
      .select({
        allocationId: schema.taAllocations.id,
        applicationId: schema.taAllocations.applicationId,
        status: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
      })
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .where(and(
        eq(schema.taAllocations.requestId, taRequest.id),
        eq(schema.taApplications.applicantId, applicantId)
      ))
      .limit(1);

    console.log('🔍 Found allocation:', allocation);

    if (allocation.length === 0) {
      console.log('❌ No allocation found for applicantId:', applicantId, 'and requestId:', taRequest.id);
      return NextResponse.json(
        { error: 'TA assignment not found for this course' },
        { status: 404 }
      );
    }

    const allocationData = allocation[0];

    // Get current allocation count BEFORE updating
    const currentAllocations = await db
      .select({
        allocationStatus: schema.taAllocations.status,
      })
      .from(schema.taAllocations)
      .where(eq(schema.taAllocations.requestId, taRequest.id));

    const acceptedAllocations = currentAllocations.filter(a => a.allocationStatus === 'accepted');
    const currentAcceptedCount = acceptedAllocations.length;

    // Get course information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, offering.courseId),
    });
    
    // ACTUALLY DELETE the allocation record
    await db
      .delete(schema.taAllocations)
      .where(eq(schema.taAllocations.id, allocationData.allocationId));

    console.log('✅ Deleted allocation with ID:', allocationData.allocationId);

    // Check if the TA has any other accepted allocations before updating application status
    const remainingAcceptedAllocations = await db
      .select({
        allocationId: schema.taAllocations.id,
      })
      .from(schema.taAllocations)
      .where(and(
        eq(schema.taAllocations.applicationId, allocationData.applicationId),
        eq(schema.taAllocations.status, 'accepted')
      ));

    // Only update application status to pending if they have no other accepted allocations
    if (remainingAcceptedAllocations.length === 0) {
      await db
        .update(schema.taApplications)
        .set({ status: 'pending' })
        .where(eq(schema.taApplications.id, allocationData.applicationId));
    }

    // Update the TA request to decrement numberOfTAs
    let newRequestStatus = taRequest.status;
    const newAcceptedCount = currentAcceptedCount - 1;
    
    if (newAcceptedCount === 0) {
      newRequestStatus = 'submitted';
    } else if (newAcceptedCount < taRequest.numberOfTAs - 1) {
      newRequestStatus = 'partially_filled';
    }

    await db
      .update(schema.taRequests)
      .set({
        numberOfTAs: Math.max(0, taRequest.numberOfTAs - 1),
        totalHours: Math.max(0, taRequest.totalHours - (allocationData?.assignedHours || 0)),
        status: newRequestStatus,
        updatedAt: new Date(),
      })
      .where(eq(schema.taRequests.id, taRequest.id));

    console.log('✅ Updated TA request status to:', newRequestStatus);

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