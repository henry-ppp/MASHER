import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { notificationService } from '../../../../../lib/notifications/notificationService';

export async function POST(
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
    const { applicantId, offeringId, assignedHours } = body;

    if (!applicantId || !offeringId || !assignedHours) {
      return NextResponse.json(
        { error: 'Missing required fields: applicantId, offeringId, assignedHours' },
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

    // Find or create a TA request for this offering
    let taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offeringId),
    });

    if (!taRequest) {
      // Create a new TA request for this offering
      const [newRequest] = await db
        .insert(schema.taRequests)
        .values({
          offeringId: offeringId,
          requestedBy: payload.userId, // TA scheduler is requesting
          status: 'submitted',
          numberOfTAs: 1, // Start with 1, can be updated later
          totalHours: assignedHours,
          requiredSkills: ['General TA Skills'],
          requestedAt: new Date(),
          updatedAt: new Date(),
        })
        .returning();
      taRequest = newRequest;
    } else {
      // Update existing request to increment numberOfTAs
      const [updatedRequest] = await db
        .update(schema.taRequests)
        .set({
          numberOfTAs: taRequest.numberOfTAs + 1,
          totalHours: taRequest.totalHours + assignedHours,
          updatedAt: new Date(),
        })
        .where(eq(schema.taRequests.id, taRequest.id))
        .returning();
      taRequest = updatedRequest;
    }

    // Find the general TA application for this applicant
    const taApplication = await db.query.taApplications.findFirst({
      where: eq(schema.taApplications.applicantId, applicantId),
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
          eq(schema.taApplications.applicantId, applicantId),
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

    // Check for existing pending allocation for this TA and offering
    const existingPending = await db
      .select({
        allocationId: schema.taAllocations.id,
        applicationId: schema.taApplications.id,
      })
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .innerJoin(schema.taRequests, eq(schema.taAllocations.requestId, schema.taRequests.id))
      .where(
        and(
          eq(schema.taApplications.applicantId, applicantId),
          eq(schema.taRequests.offeringId, offeringId),
          eq(schema.taAllocations.status, 'pending')
        )
      );

    let courseSpecificApplication;
    let newAllocation;

    if (existingPending.length > 0) {
      // Update the existing application and allocation to 'accepted'
      const { allocationId, applicationId } = existingPending[0];
      await db
        .update(schema.taApplications)
        .set({ status: 'offered', reviewedBy: payload.userId, reviewedAt: new Date() })
        .where(eq(schema.taApplications.id, applicationId));
      const [updatedAllocation] = await db
        .update(schema.taAllocations)
        .set({
          assignedHours: assignedHours,
          status: 'accepted',
          assignedBy: payload.userId,
          conflictChecked: true,
          assignedAt: new Date(),
        })
        .where(eq(schema.taAllocations.id, allocationId))
        .returning();
      courseSpecificApplication = { id: applicationId };
      newAllocation = updatedAllocation;
    } else {
      // Create a new application specifically for this course request
      const [createdApplication] = await db
        .insert(schema.taApplications)
        .values({
          applicantId: applicantId,
          status: 'offered',
          reviewedBy: payload.userId,
          reviewedAt: new Date(),
          appliedAt: new Date(),
        })
        .returning();
      courseSpecificApplication = createdApplication;
      
      // Check if applicationData record already exists for this application and term
      const offering = await db.query.courseOfferings.findFirst({
        where: eq(schema.courseOfferings.id, offeringId),
      });
      
      if (offering) {
        // Check if applicationData already exists for this application and term
        const existingApplicationData = await db.query.applicationData.findFirst({
          where: and(
            eq(schema.applicationData.taApplicationId, createdApplication.id),
            eq(schema.applicationData.termId, offering.termId)
          ),
        });

        // Only create applicationData if it doesn't already exist
        if (!existingApplicationData) {
          await db.insert(schema.applicationData).values({
            taApplicationId: createdApplication.id,
            termId: offering.termId,
            studentNumber: '00000000', // Placeholder since we don't have this info
            programLevel: 'graduate', // Default value
            yearStanding: '1st year', // Default value
            major: 'Computer Science', // Default value
            gpa: null,
            percentage: null,
            department: 'Computer Science',
            preferredDomains: [],
            preferredTerms: [],
            preferredCourses: [],
            coursePriorities: [],
            courseDisplayNames: [],
            taSummary: 'Assigned via scheduler',
            skills: [],
            qualifications: [],
            relevantCourses: [],
            teachingExperience: '',
            status: 'submitted',
            createdAt: new Date(),
            updatedAt: new Date(),
            submittedAt: new Date(),
          });
        }
      }
      
      // Create the TA allocation
      const [createdAllocation] = await db.insert(schema.taAllocations).values({
        applicationId: courseSpecificApplication.id,
        requestId: taRequest.id, // Set requestId
        assignedHours,
        status: 'accepted',
        assignedBy: payload.userId,
        conflictChecked: true,
        assignedAt: new Date(),
      }).returning();
      newAllocation = createdAllocation;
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

    // Get course and instructor information for notifications
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });

    const instructor = await db.query.instructors.findFirst({
      where: eq(schema.instructors.courseOfferingId, offeringId),
    });

    // Trigger notifications for TA assignment (ONLY notify the TA)
    if (course) {
      try {
        console.log('🔔 Creating notification for TA assignment:', {
          taUserId: applicantId,
          courseCode: course.subject,
          courseNumber: course.number,
          hours: assignedHours,
          section: offering.section
        });
        
        await notificationService.notifyTAAssignment(
          applicantId, // TA user ID
          course.subject, // Course code (e.g., "COSC")
          course.number, // Course number (e.g., "101")
          assignedHours,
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
    }

    return NextResponse.json({
      message: 'TA assigned successfully',
      allocation: newAllocation,
      requestStatus: newRequestStatus,
    }, { status: 201 });

  } catch (error) {
    console.error('Error assigning TA:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 