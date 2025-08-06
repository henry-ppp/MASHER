import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function POST(request: NextRequest) {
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

    const body = await request.json();
    const { taId, offeringId, assignments } = body;

    if (!taId || !offeringId || !assignments || !Array.isArray(assignments) || assignments.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: taId, offeringId, assignments' },
        { status: 400 }
      );
    }

    // Verify the course offering exists
    const offering = await db.query.courseOfferings.findFirst({
      where: eq(schema.courseOfferings.id, offeringId),
    });

    if (!offering) {
      return NextResponse.json(
        { error: 'Course offering not found' },
        { status: 404 }
      );
    }

    // Find or create a TA request for this offering
    let taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offeringId),
    });

    if (!taRequest) {
      // Calculate total hours from all assignments
      const totalHours = assignments.reduce((sum, assignment) => sum + assignment.hoursPerWeek, 0);
      
      // Create a new TA request for this offering
      const [newRequest] = await db
        .insert(schema.taRequests)
        .values({
          offeringId: offeringId,
          requestedBy: payload.userId,
          status: 'submitted',
          numberOfTAs: 1,
          totalHours: totalHours,
          requiredSkills: ['General TA Skills'],
          requestedAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      taRequest = newRequest;
    }

    // Find the TA application for this applicant
    const taApplication = await db.query.taApplications.findFirst({
      where: eq(schema.taApplications.applicantId, taId),
    });

    if (!taApplication) {
      return NextResponse.json(
        { error: 'TA application not found for this applicant' },
        { status: 404 }
      );
    }

    // Check if TA is already allocated to this specific course (only block if status is 'accepted')
    const existingAcceptedAllocation = await db
      .select()
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .innerJoin(schema.taRequests, eq(schema.taAllocations.requestId, schema.taRequests.id))
      .where(
        and(
          eq(schema.taApplications.applicantId, taId),
          eq(schema.taRequests.offeringId, offeringId),
          eq(schema.taAllocations.status, 'accepted')
        )
      );

    if (existingAcceptedAllocation.length > 0) {
      return NextResponse.json(
        { error: 'TA is already allocated to this course' },
        { status: 409 }
      );
    }

    // Create allocations for each duty
    const createdAllocations = [];
    
    // Update the TA application status to 'offered' when assigning
    await db
      .update(schema.taApplications)
      .set({ 
        status: 'offered', 
        reviewedBy: payload.userId, 
        reviewedAt: new Date() 
      })
      .where(eq(schema.taApplications.id, taApplication.id));
    
    for (const assignment of assignments) {
      const { dutyName, hoursPerWeek, useCourseMeetingTime, meetingStart, meetingEnd } = assignment;
      
      try {
        // Create the TA allocation
        const [newAllocation] = await db
          .insert(schema.taAllocations)
          .values({
            applicationId: taApplication.id,
            requestId: taRequest.id,
            dutyName: dutyName,
            assignedHours: hoursPerWeek,
            useCourseMeetingTime: useCourseMeetingTime ?? true,
            status: 'accepted',
            assignedBy: payload.userId,
            conflictChecked: true,
            assignedAt: new Date(),
          })
          .returning();
        
        createdAllocations.push(newAllocation);
      } catch (allocationError) {
        console.error('Error creating allocation:', allocationError);
        throw allocationError;
      }
    }

    // Update the TA request status if needed
    const totalAllocations = await db
      .select({
        allocationStatus: schema.taAllocations.status,
      })
      .from(schema.taAllocations)
      .where(eq(schema.taAllocations.requestId, taRequest.id));

    const acceptedAllocations = totalAllocations.filter(a => a.allocationStatus === 'accepted');
    
    let newRequestStatus = taRequest.status;
    if (acceptedAllocations.length >= taRequest.numberOfTAs) {
      newRequestStatus = 'filled';
    } else if (acceptedAllocations.length > 0) {
      newRequestStatus = 'partially_filled';
    }

    if (newRequestStatus !== taRequest.status) {
      await db
        .update(schema.taRequests)
        .set({
          status: newRequestStatus,
          updatedAt: new Date(),
        })
        .where(eq(schema.taRequests.id, taRequest.id));
    }

    return NextResponse.json({
      message: 'TA assigned successfully',
      allocations: createdAllocations,
      requestStatus: newRequestStatus,
    }, { status: 201 });

  } catch (error) {
    console.error('Error assigning TA:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      name: error instanceof Error ? error.name : undefined
    });
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 