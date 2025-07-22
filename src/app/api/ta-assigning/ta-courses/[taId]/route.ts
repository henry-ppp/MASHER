import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest, { params }: { params: { taId: string } }) {
  try {
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { taId } = params;

    // Query to find courses the TA is assigned to
    const taCourses = await db
      .select({
        // Course info
        courseId: schema.courses.id,
        subject: schema.courses.subject,
        number: schema.courses.number,
        title: schema.courses.title,
        description: schema.courses.description,
        
        // Offering info
        offeringId: schema.courseOfferings.id,
        section: schema.courseOfferings.section,
        seats: schema.courseOfferings.seats,
        offeringStatus: schema.courseOfferings.status,
        
        // Term info
        termCode: schema.terms.code,
        termName: schema.terms.name,
        termStartDate: schema.terms.startDate,
        termEndDate: schema.terms.endDate,
        
        // Application info
        applicationId: schema.taApplications.id,
        applicationStatus: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
        
        // Allocation info
        allocationId: schema.taAllocations.id,
        assignedHours: schema.taAllocations.assignedHours,
        allocationStatus: schema.taAllocations.status,
        assignedAt: schema.taAllocations.assignedAt,
        
        // Request info
        requestId: schema.taRequests.id,
        totalHours: schema.taRequests.totalHours,
        numberOfTAs: schema.taRequests.numberOfTAs,
      })
      .from(schema.users)
      .leftJoin(schema.taApplications, eq(schema.users.id, schema.taApplications.applicantId))
      .leftJoin(schema.taAllocations, eq(schema.taApplications.id, schema.taAllocations.applicationId))
      .leftJoin(schema.taRequests, eq(schema.taApplications.requestId, schema.taRequests.id))
      .leftJoin(schema.courseOfferings, eq(schema.taRequests.offeringId, schema.courseOfferings.id))
      .leftJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
      .leftJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .where(
        and(
          eq(schema.users.id, taId),
          // Only include accepted allocations (assigned courses)
          eq(schema.taAllocations.status, 'accepted')
        )
      );

    // Group by course to avoid duplicates
    const uniqueCourses = taCourses.reduce((acc, course) => {
      const courseKey = `${course.courseId}-${course.offeringId}`;
      if (!acc[courseKey]) {
        acc[courseKey] = {
          course: {
            id: course.courseId,
            subject: course.subject,
            number: course.number,
            title: course.title,
            description: course.description,
          },
          offering: {
            id: course.offeringId,
            section: course.section,
            seats: course.seats,
            status: course.offeringStatus,
          },
          term: {
            code: course.termCode,
            name: course.termName,
            startDate: course.termStartDate,
            endDate: course.termEndDate,
          },
          assignment: {
            applicationId: course.applicationId,
            applicationStatus: course.applicationStatus,
            appliedAt: course.appliedAt,
            allocationId: course.allocationId,
            assignedHours: course.assignedHours,
            allocationStatus: course.allocationStatus,
            assignedAt: course.assignedAt,
            totalHours: course.totalHours,
            numberOfTAs: course.numberOfTAs,
          }
        };
      }
      return acc;
    }, {} as Record<string, any>);

    const courses = Object.values(uniqueCourses);

    return NextResponse.json({
      taId,
      assignedCourses: courses,
      totalAssignedCourses: courses.length,
      totalAssignedHours: courses.reduce((sum, course) => sum + (course.assignment.assignedHours || 0), 0)
    });

  } catch (error) {
    console.error('Error fetching TA courses:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 