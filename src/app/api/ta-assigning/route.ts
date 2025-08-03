import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('instructor'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler or Instructor role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const termId = searchParams.get('termId');

    // If user is ta_scheduler, show all courses. If user is instructor, show only their assigned courses
    const isInstructor = payload.roles.includes('instructor');
    const isTAScheduler = payload.roles.includes('ta_scheduler');

    // Fetch courses where the current user is assigned as an instructor
    const coursesWithData = await db
      .select({
        courseId: schema.courses.id,
        courseCode: schema.courses.subject,
        courseNumber: schema.courses.number,
        courseTitle: schema.courses.title,
        offeringId: schema.courseOfferings.id,
        section: schema.courseOfferings.section,
        termCode: schema.terms.code,
        termName: schema.terms.name,
        termId: schema.terms.id,
        instructorName: schema.instructors.name,
        instructorId: schema.instructors.userId,
        taRequestId: schema.taRequests.id,
        taRequestStatus: schema.taRequests.status,
        numberOfTAs: schema.taRequests.numberOfTAs,
        totalHours: schema.taRequests.totalHours,
        // Add TA allocation data
        applicationId: schema.taApplications.id,
        allocationId: schema.taAllocations.id,
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
        // Add user data for TA names
        taUserId: schema.users.id,
        taFirstName: schema.users.legalFirst,
        taLastName: schema.users.legalLast,
      })
      .from(schema.courses)
      .innerJoin(schema.courseOfferings, eq(schema.courses.id, schema.courseOfferings.courseId))
      .innerJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .leftJoin(schema.instructors, eq(schema.courseOfferings.id, schema.instructors.courseOfferingId))
      .leftJoin(schema.taRequests, eq(schema.courseOfferings.id, schema.taRequests.offeringId))
      .leftJoin(schema.taAllocations, eq(schema.taRequests.id, schema.taAllocations.requestId))
      .leftJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .where(
        and(
          eq(schema.courseOfferings.status, 'open'),
          eq(schema.courseOfferings.isDeleted, false),
          // Add term filter if provided
          termId ? eq(schema.terms.id, termId) : undefined,
          // Only filter by instructor if user is an instructor (not a TA scheduler)
          isInstructor ? eq(schema.instructors.userId, payload.userId) : undefined
        )
      )
      .orderBy(desc(schema.courses.subject), schema.courses.number);

    // Group by course and calculate summary data
    const courseMap = new Map();
    
    for (const row of coursesWithData) {
      const courseKey = `${row.courseCode} ${row.courseNumber}`;
      
      if (!courseMap.has(courseKey)) {
        courseMap.set(courseKey, {
          id: row.courseId,
          code: courseKey,
          title: row.courseTitle,
          offerings: [],
          totalTAsRequested: 0,
          totalTAsAssigned: 0,
          totalHoursRequested: 0,
          totalHoursAssigned: 0,
        });
      }
      
      const course = courseMap.get(courseKey);
      
      // Add offering if not already present
      const offeringExists = course.offerings.some((o: any) => o.id === row.offeringId);
      if (!offeringExists && row.offeringId) {
        course.offerings.push({
          id: row.offeringId,
          section: row.section,
          term: row.termCode,
          termName: row.termName,
          termId: row.termId,
          instructor: row.instructorName || 'Unassigned',
          hasInstructor: !!row.instructorId,
          taRequestStatus: row.taRequestStatus || 'none',
          numberOfTAs: row.numberOfTAs || 0,
          totalHours: row.totalHours || 0,
        });
      }
      
      // Update totals
      if (row.taRequestId) {
        course.totalTAsRequested += row.numberOfTAs || 0;
        course.totalHoursRequested += row.totalHours || 0;
      }
      
      // Count accepted allocations
      if (row.allocationId && row.allocationStatus === 'accepted') {
        course.totalTAsAssigned += 1;
        course.totalHoursAssigned += row.assignedHours || 0;
      }
    }

    // Calculate course status and availability
    const coursesWithStatus = Array.from(courseMap.values()).map(course => {
      const hasInstructor = course.offerings.some((offering: any) => offering.hasInstructor);
      const totalOfferings = course.offerings.length;
      const offeringsWithInstructor = course.offerings.filter((offering: any) => offering.hasInstructor).length;
      
      let status = 'Pending';
      if (course.totalTAsAssigned >= course.totalTAsRequested && course.totalTAsRequested > 0) {
        status = 'Fully Assigned';
      } else if (course.totalTAsAssigned > 0) {
        status = 'Partially Assigned';
      }
      
      return {
        ...course,
        status,
        hasInstructor,
        totalOfferings,
        offeringsWithInstructor,
        isAvailableForTA: hasInstructor && course.totalTAsRequested > 0
      };
    });

    return NextResponse.json({
      courses: coursesWithStatus,
      summary: {
        totalCourses: coursesWithStatus.length,
        coursesWithRequests: coursesWithStatus.filter(c => c.totalTAsRequested > 0).length,
        coursesFullyAssigned: coursesWithStatus.filter(c => c.status === 'Fully Assigned').length,
        coursesPartiallyAssigned: coursesWithStatus.filter(c => c.status === 'Partially Assigned').length,
        coursesPending: coursesWithStatus.filter(c => c.status === 'Pending').length,
      }
    });
  } catch (error) {
    console.error('Error fetching courses for TA assigning:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 