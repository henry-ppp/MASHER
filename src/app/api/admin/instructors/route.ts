import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, users, courseOfferings, courses, terms, roles } from '@/db/schema';
import { eq, and, desc, gte } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { withSimpleAuditLog } from '@/utils/withAuditLog';

// GET /api/admin/instructors - Get all instructor assignments
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const currentDate = new Date();
    
    const instructorAssignments = await db
      .select({
        instructorId: instructors.id,
        userId: instructors.userId,
        courseOfferingId: instructors.courseOfferingId,
        instructorName: instructors.name,
        userEmail: users.ubcEmail,
        username: users.username,
        userFirstName: users.legalFirst,
        userLastName: users.legalLast,
        userPreferredName: users.preferredName,
        offeringSection: courseOfferings.section,
        offeringSeats: courseOfferings.seats,
        offeringStatus: courseOfferings.status,
        courseId: courses.id,
        courseSubject: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        termId: terms.id,
        termCode: terms.code,
        termName: terms.name,
      })
      .from(instructors)
      .innerJoin(users, eq(instructors.userId, users.id))
      .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .where(gte(terms.endDate, currentDate)) // Only show assignments for non-ended terms
      .orderBy(desc(instructors.id));

    return NextResponse.json(instructorAssignments);
  } catch (error) {
    console.error('Error fetching instructor assignments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/instructors - Assign an instructor to a course offering
export async function POST(request: NextRequest) {
  let payload: any = null;
  let userId: string = '';
  let courseOfferingId: string = '';
  
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    payload = verifyToken(token);
    if (!payload || !payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    userId = body.userId;
    courseOfferingId = body.courseOfferingId;

    if (!userId || !courseOfferingId) {
      return NextResponse.json(
        { error: 'User ID and Course Offering ID are required' },
        { status: 400 }
      );
    }

    // Verify the user exists and has instructor role
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userRoles = await db
      .select()
      .from(roles)
      .where(eq(roles.userId, userId));

    const hasInstructorRole = userRoles.some(role => role.role === 'instructor');
    if (!hasInstructorRole) {
      return NextResponse.json(
        { error: 'User must have instructor role' },
        { status: 400 }
      );
    }

    // Verify the course offering exists
    const offering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, courseOfferingId))
      .limit(1);

    if (offering.length === 0) {
      return NextResponse.json({ error: 'Course offering not found' }, { status: 404 });
    }

    // Check if instructor is already assigned to this offering
    const existingAssignment = await db
      .select()
      .from(instructors)
      .where(
        and(
          eq(instructors.userId, userId),
          eq(instructors.courseOfferingId, courseOfferingId)
        )
      )
      .limit(1);

    if (existingAssignment.length > 0) {
      return NextResponse.json(
        { error: 'Instructor is already assigned to this course offering' },
        { status: 400 }
      );
    }

    // Get additional information for audit logging
    const courseInfo = await db
      .select()
      .from(courses)
      .where(eq(courses.id, offering[0].courseId))
      .limit(1);

    const termInfo = await db
      .select()
      .from(terms)
      .where(eq(terms.id, offering[0].termId))
      .limit(1);

    // Create the instructor assignment with audit logging
    const instructorName = `${user[0].legalFirst} ${user[0].legalLast}`;
    
    // Prepare user context for audit logging
    const userContext = {
      id: payload.userId,
      email: payload.email || 'unknown@ubc.ca',
      roles: payload.roles || ['admin'],
      preferredName: payload.username || 'Unknown User',
      legalFirstName: payload.username || 'Unknown User'
    };

    const auditResult = await withSimpleAuditLog(
      async () => {
        const newInstructor = await db
          .insert(instructors)
          .values({
            userId,
            courseOfferingId,
            name: instructorName,
          })
          .returning();
        
        return newInstructor[0];
      },
      userContext,
      "CREATE", // Use CREATE action for new instructor assignments
      "Instructor_Assignment", // Use Instructor_Assignment as target
      {
        beforeState: 'unassigned',
        afterState: 'assigned',
        instructorName: instructorName,
        instructorUserId: userId,
        instructorEmail: user[0].ubcEmail || 'unknown@ubc.ca',
        courseCode: courseInfo[0]?.subject || '',
        courseNumber: courseInfo[0]?.number || '',
        courseTitle: courseInfo[0]?.title || '',
        section: offering[0].section || '',
        termCode: termInfo[0]?.code || '',
        termName: termInfo[0]?.name || '',
        offeringId: courseOfferingId,
        assignmentId: '' // Will be filled after creation
      }
    );

    // Return the result from audit logging
    if (auditResult.success && auditResult.data) {
      return NextResponse.json(auditResult.data, { status: 201 });
    } else {
      return NextResponse.json(
        { error: 'Failed to create instructor assignment' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error creating instructor assignment:', error);
    
    // Log audit event for failed assignment
    try {
      if (payload) {
        const userContext = {
          id: payload.userId,
          email: payload.email || 'unknown@ubc.ca',
          roles: payload.roles || ['admin'],
          preferredName: payload.username || 'Unknown User',
          legalFirstName: payload.username || 'Unknown User'
        };

        await withSimpleAuditLog(
          async () => ({ error: error instanceof Error ? error.message : 'Unknown error' }),
          userContext,
          "INSTRUCTOR_ASSIGNMENT_FAILED",
          "instructor_assignment",
          {
            error: error instanceof Error ? error.message.substring(0, 200) : 'Unknown error',
            userId: userId || 'unknown',
            courseOfferingId: courseOfferingId || 'unknown'
          }
        );
      }
    } catch (auditError) {
      console.error("Failed to log audit event for failed instructor assignment:", auditError);
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 