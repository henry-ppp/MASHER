import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, ne } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

function formatMeetingTime(meetings: any[]): string {
  if (!meetings.length) return '';
  return meetings
    .map(m => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][m.dayOfWeek]} ${m.startTime}-${m.endTime}`)
    .join('; ');
}

export async function GET(req: NextRequest) {
  try {
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('head_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler, Admin, or Head Admin role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const termId = searchParams.get('termId');
    console.log('TA Allocations API - CourseId:', courseId, 'TermId:', termId);
    
    if (!courseId) {
      return NextResponse.json({ error: 'Missing courseId' }, { status: 400 });
    }

    // Fetch course
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    // Fetch all TA allocations for this course with related data
    const taAllocations = await db
      .select({
        // Course and offering info
        courseCode: schema.courses.subject,
        courseNumber: schema.courses.number,
        section: schema.courseOfferings.section,
        termCode: schema.terms.code,
        termName: schema.terms.name,
        
        // TA info
        taFirstName: schema.users.legalFirst,
        taLastName: schema.users.legalLast,
        taEmail: schema.users.ubcEmail,
        
        // Allocation info
        allocationId: schema.taAllocations.id,
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
        
        // Meeting info
        meetingId: schema.courseMeetings.id,
        dayOfWeek: schema.courseMeetings.dayOfWeek,
        startTime: schema.courseMeetings.startTime,
        endTime: schema.courseMeetings.endTime,
      })
      .from(schema.courses)
      .innerJoin(schema.courseOfferings, eq(schema.courses.id, schema.courseOfferings.courseId))
      .innerJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .leftJoin(schema.taRequests, and(
        eq(schema.courseOfferings.id, schema.taRequests.offeringId),
        eq(schema.taRequests.isDeleted, false),
        ne(schema.taRequests.status, 'cancelled')
      ))
      .leftJoin(schema.taAllocations, eq(schema.taRequests.id, schema.taAllocations.requestId))
      .leftJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .leftJoin(schema.courseMeetings, eq(schema.courseOfferings.id, schema.courseMeetings.offeringId))
      .where(
        and(
          eq(schema.courses.id, courseId),
          eq(schema.courseOfferings.status, 'open'),
          eq(schema.courseOfferings.isDeleted, false),
          eq(schema.taAllocations.status, 'accepted'),
          // Add term filter if specified
          ...(termId && termId !== 'all' ? [eq(schema.terms.id, termId)] : [])
        )
      );

    console.log('TA Allocations API - Found allocations:', taAllocations.length);

    if (!taAllocations.length) {
      // Check if there are any offerings for this course and term
      const offerings = await db
        .select({
          offeringId: schema.courseOfferings.id,
          instructorAssigned: schema.instructors.id,
          taRequestId: schema.taRequests.id,
        })
        .from(schema.courseOfferings)
        .leftJoin(schema.instructors, eq(schema.courseOfferings.id, schema.instructors.courseOfferingId))
        .leftJoin(schema.taRequests, and(
          eq(schema.courseOfferings.id, schema.taRequests.offeringId),
          eq(schema.taRequests.isDeleted, false),
          ne(schema.taRequests.status, 'cancelled')
        ))
        .where(
          and(
            eq(schema.courseOfferings.courseId, courseId),
            eq(schema.courseOfferings.status, 'open'),
            eq(schema.courseOfferings.isDeleted, false),
            // Add term filter if specified
            ...(termId && termId !== 'all' ? [eq(schema.courseOfferings.termId, termId)] : [])
          )
        );

      if (!offerings.length) {
        return NextResponse.json({ error: 'No offerings found for this course and term' }, { status: 404 });
      }

      const hasInstructorAssigned = offerings.some(o => o.instructorAssigned);
      const hasTARequest = offerings.some(o => o.taRequestId);

      if (!hasInstructorAssigned) {
        return NextResponse.json({ error: 'No TA allocations available - instructor not assigned' }, { status: 404 });
      }

      if (!hasTARequest) {
        return NextResponse.json({ error: 'No TA allocations available - pending TA request' }, { status: 404 });
      }

      return NextResponse.json({ error: 'No TA allocations found for this course' }, { status: 404 });
    }

    // Group allocations by TA and section
    const taAssignmentMap = new Map();
    
    for (const allocation of taAllocations) {
      const taKey = `${allocation.taFirstName} ${allocation.taLastName}`;
      const sectionKey = `${allocation.courseCode} ${allocation.courseNumber} ${allocation.section}`;
      const assignmentKey = `${taKey}|${sectionKey}`;
      
      if (!taAssignmentMap.has(assignmentKey)) {
        taAssignmentMap.set(assignmentKey, {
          taName: taKey,
          taEmail: allocation.taEmail,
          course: `${allocation.courseCode} ${allocation.courseNumber}`,
          section: allocation.section,
          term: allocation.termCode,
          termName: allocation.termName,
          assignedHours: allocation.assignedHours || 0,
          meetings: []
        });
      }
      
      // Add meeting time if not already present
      if (allocation.meetingId) {
        const meeting = {
          dayOfWeek: allocation.dayOfWeek,
          startTime: allocation.startTime,
          endTime: allocation.endTime
        };
        
        const existingMeeting = taAssignmentMap.get(assignmentKey).meetings.find(
          (m: any) => m.dayOfWeek === meeting.dayOfWeek && 
                     m.startTime === meeting.startTime && 
                     m.endTime === meeting.endTime
        );
        
        if (!existingMeeting) {
          taAssignmentMap.get(assignmentKey).meetings.push(meeting);
        }
      }
    }

    // CSV header
    const header = [
      'TA Name',
      'TA Email',
      'Course',
      'Section',
      'Term',
      'Meeting Times',
      'Hours Assigned',
      'Status'
    ];

    const rows: string[][] = [];

    // Process each TA assignment
    for (const assignment of taAssignmentMap.values()) {
      const row = [
        assignment.taName,
        assignment.taEmail || '',
        assignment.course,
        assignment.section,
        assignment.term,
        formatMeetingTime(assignment.meetings),
        assignment.assignedHours.toString(),
        'Active'
      ];
      rows.push(row);
    }

    // Wrap each value in double quotes and join with commas
    const csv = `${header.map(h => `"${h}"`).join(',')}` + '\n' + rows.map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=ta_allocations_${course.subject}_${course.number}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting TA allocations CSV:', error);
    return NextResponse.json({ error: 'Failed to export TA allocations CSV' }, { status: 500 });
  }
} 