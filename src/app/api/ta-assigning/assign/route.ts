import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { withSimpleAuditLog } from '@/utils/withAuditLog';
import { notificationService } from '@/lib/notifications/notificationService';

export async function POST(request: NextRequest) {
  // Declare variables at function scope for audit logging
  let payload: any = null;
  let taId: string;
  let offeringId: string;
  let assignments: any[];
  
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    const body = await request.json();
    taId = body.taId;
    offeringId = body.offeringId;
    assignments = body.assignments;

    if (!taId || !offeringId || !assignments || !Array.isArray(assignments) || assignments.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: taId, offeringId, assignments' },
        { status: 400 }
      );
    }

    // Validate assignment data
    for (const assignment of assignments) {
      if (!assignment.dutyName || typeof assignment.hoursPerWeek !== 'number' || assignment.hoursPerWeek <= 0) {
        return NextResponse.json(
          { error: 'Invalid assignment data: dutyName and hoursPerWeek (positive number) are required' },
          { status: 400 }
        );
      }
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
      const totalHours = Math.round(assignments.reduce((sum, assignment) => sum + assignment.hoursPerWeek, 0));
      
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

    // Get additional information for audit logging
    const taUser = await db.query.users.findFirst({
      where: eq(schema.users.id, taId),
    });

    const courseInfo = await db.query.courses.findFirst({
      where: eq(schema.courses.id, offering.courseId),
    });

    const termInfo = await db.query.terms.findFirst({
      where: eq(schema.terms.id, offering.termId),
    });

    const instructorInfo = await db.query.instructors.findFirst({
      where: eq(schema.instructors.courseOfferingId, offeringId),
    });

    // Prepare user context for audit logging
    const user = {
      id: payload.userId,
      email: payload.email || 'unknown@ubc.ca',
      roles: payload.roles || ['ta_scheduler'],
      preferredName: payload.username || 'Unknown User',
      legalFirstName: payload.username || 'Unknown User'
    };

    // Audit log the TA assignment
    const auditResult = await withSimpleAuditLog(
      async () => {
        return { success: true, allocations: createdAllocations };
      },
      user,
      "CREATE", // Use CREATE action for new assignments
      "Ta_Assignment", // Use Ta_Assignment as target
      {
        beforeState: 'unassigned',
        afterState: 'assigned',
                                taName: taUser ? `${taUser.legalFirst || ''} ${taUser.legalLast || ''}`.trim() : 'Unknown TA',
        taUserId: taId,
        courseCode: courseInfo?.subject || '',
        courseNumber: courseInfo?.number || '',
        courseTitle: courseInfo?.title || '',
        section: offering.section || '',
        instructorName: instructorInfo?.name || 'Unassigned',
        instructorId: instructorInfo?.userId || '',
        termCode: termInfo?.code || '',
        termName: termInfo?.name || '',
        offeringId: offeringId,
        allocationId: createdAllocations[0]?.id || '',
        dutyName: assignments[0]?.dutyName || '',
        assignedHours: assignments.reduce((sum, assignment) => sum + assignment.hoursPerWeek, 0),
        status: 'accepted'
      }
    );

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

    // Get course information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, offering.courseId),
    });

    // Trigger notifications for TA assignment (ONLY notify the TA)
    console.log('🔔 About to create TA assignment notification...');
    console.log('🔔 Course data:', course);
    console.log('🔔 TA ID:', taId);
    console.log('🔔 Notification service available:', !!notificationService);
    
    if (course) {
      try {
        console.log('🔔 Creating notification for TA assignment:', {
          taUserId: taId,
          courseCode: course.subject,
          courseNumber: course.number,
          totalHours: assignments.reduce((sum, a) => sum + a.hoursPerWeek, 0),
          section: offering.section
        });
        
        // Calculate total hours from all assignments
        const totalHours = assignments.reduce((sum, assignment) => sum + assignment.hoursPerWeek, 0);
        
        console.log('🔔 Calling notificationService.notifyTAAssignment...');
        await notificationService.notifyTAAssignment(
          taId, // TA user ID
          course.subject, // Course code (e.g., "COSC")
          course.number, // Course number (e.g., "101")
          totalHours,
          offering.section
        );
        
        console.log('✅ TA assignment notification created successfully');
      } catch (error) {
        console.error('❌ Failed to send notification:', error);
        console.error('Error details:', {
          message: error instanceof Error ? error.message : 'Unknown error',
          stack: error instanceof Error ? error.stack : undefined
        });
        // Don't fail the assignment if notification fails
      }
    } else {
      console.warn('⚠️ No course found for notification');
      console.warn('⚠️ Course query result:', course);
    }

    return NextResponse.json({
      message: 'TA assigned successfully',
      allocations: createdAllocations,
      requestStatus: newRequestStatus,
    }, { status: 201 });

  } catch (error) {
    console.error('Error assigning TA:', error);
    
    // Log audit event for failed assignment
    try {
      if (payload) {
        const user = {
          id: payload.userId,
          email: payload.email || 'unknown@ubc.ca',
          roles: payload.roles || ['ta_scheduler'],
          preferredName: payload.username || 'Unknown User',
          legalFirstName: payload.username || 'Unknown User'
        };

        await withSimpleAuditLog(
          async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
          user,
          "TA_ASSIGNMENT_FAILED",
          "ta_assignment",
          {
            error: error instanceof Error ? error.message.substring(0, 200) : 'Unknown error',
            taId: taId || 'unknown',
            offeringId: offeringId || 'unknown',
            assignmentCount: assignments?.length || 0,
            firstAssignment: assignments?.[0] ? {
              dutyName: assignments[0].dutyName?.substring(0, 50) || 'unknown',
              hoursPerWeek: assignments[0].hoursPerWeek || 0
            } : null
          }
        );
      }
    } catch (auditError) {
      console.error("Failed to log audit event for failed assignment:", auditError);
    }
    
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 