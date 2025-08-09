import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, users, courseOfferings, courses, terms } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { withSimpleAuditLog } from '@/utils/withAuditLog';

// DELETE /api/admin/instructors/[id] - Remove an instructor assignment
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  let payload: any = null;
  let assignmentId: string = '';
  
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = params;
    assignmentId = id;

    if (!id) {
      return NextResponse.json({ error: 'Instructor assignment ID is required' }, { status: 400 });
    }

    // Check if the instructor assignment exists and get related information
    const existingAssignment = await db
      .select({
        instructorId: instructors.id,
        userId: instructors.userId,
        courseOfferingId: instructors.courseOfferingId,
        instructorName: instructors.name,
        userEmail: users.ubcEmail,
        courseCode: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        section: courseOfferings.section,
        termCode: terms.code,
        termName: terms.name,
      })
      .from(instructors)
      .innerJoin(users, eq(instructors.userId, users.id))
      .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .where(eq(instructors.id, id))
      .limit(1);

    if (existingAssignment.length === 0) {
      return NextResponse.json({ error: 'Instructor assignment not found' }, { status: 404 });
    }

    const assignment = existingAssignment[0];

    // Prepare user context for audit logging
    const userContext = {
      id: payload.userId,
      email: payload.email || 'unknown@ubc.ca',
      roles: payload.roles || ['admin'],
      preferredName: payload.username || 'Unknown User',
      legalFirstName: payload.username || 'Unknown User'
    };

    // Delete the instructor assignment with audit logging
    const auditResult = await withSimpleAuditLog(
      async () => {
        await db
          .delete(instructors)
          .where(eq(instructors.id, id));
        
        return { success: true, message: 'Instructor assignment removed successfully' };
      },
      userContext,
      "DELETE", // Use DELETE action for removing assignments
      "Instructor_Assignment", // Use Instructor_Assignment as target
      {
        beforeState: 'assigned',
        afterState: 'removed',
        instructorName: assignment.instructorName,
        instructorUserId: assignment.userId,
        instructorEmail: assignment.userEmail || 'unknown@ubc.ca',
        courseCode: assignment.courseCode || '',
        courseNumber: assignment.courseNumber || '',
        courseTitle: assignment.courseTitle || '',
        section: assignment.section || '',
        termCode: assignment.termCode || '',
        termName: assignment.termName || '',
        offeringId: assignment.courseOfferingId,
        assignmentId: assignment.instructorId
      }
    );

    // Return the result from audit logging
    if (auditResult.success && auditResult.data) {
      return NextResponse.json(auditResult.data);
    } else {
      return NextResponse.json(
        { error: 'Failed to remove instructor assignment' },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error('Error removing instructor assignment:', error);
    
    // Log audit event for failed removal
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
          "INSTRUCTOR_REMOVAL_FAILED",
          "instructor_assignment",
          {
            error: error instanceof Error ? error.message.substring(0, 200) : 'Unknown error',
            assignmentId: assignmentId || 'unknown'
          }
        );
      }
    } catch (auditError) {
      console.error("Failed to log audit event for failed instructor removal:", auditError);
    }
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 