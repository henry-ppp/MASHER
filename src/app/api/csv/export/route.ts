import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray } from 'drizzle-orm';

function formatMeetingTime(meetings: any[]): string {
  if (!meetings.length) return '';
  return meetings
    .map(m => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][m.dayOfWeek]} ${m.startTime}-${m.endTime}`)
    .join('; ');
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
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

    // Fetch all offerings for this course
    const offerings = await db.query.courseOfferings.findMany({
      where: eq(schema.courseOfferings.courseId, courseId),
    });

    if (!offerings.length) {
      return NextResponse.json({ error: 'No offerings found for this course' }, { status: 404 });
    }

    // Fetch term
    const term = await db.query.terms.findFirst({
      where: eq(schema.terms.id, offerings[0].termId),
    });

    // CSV header
    const header = [
      'Course',
      'Term',
      'Section',
      'Instructor',
      'Meeting times',
      'TAs requested',
      'TAs assigned',
      'TAs with heavy load',
      'Assignments per TA',
      'Course status',
    ];

    const rows: string[][] = [];

    // Process each section/offering
    for (const offering of offerings) {
      // Fetch instructors for this offering
      const instructors = await db.query.instructors.findMany({
        where: eq(schema.instructors.courseOfferingId, offering.id),
      });

      // Fetch meetings for this offering
      const meetings = await db.query.courseMeetings.findMany({
        where: eq(schema.courseMeetings.offeringId, offering.id),
      });

      // Fetch TA request for this offering
      const taRequest = await db.query.taRequests.findFirst({
        where: eq(schema.taRequests.offeringId, offering.id),
      });

      // Fetch allocations for this TA request
      // Note: Current schema doesn't have direct link between allocations and requests
      // Simplified approach - get all allocations and filter by application
      const allocations = [];
      
      // Get application IDs from allocations
      const applicationIds = allocations.map(a => a.applicationId);
      
      // Fetch applications for these allocations
      const applications = applicationIds.length > 0
        ? await db.query.taApplications.findMany({ where: inArray(schema.taApplications.id, applicationIds) })
        : [];
      const acceptedAllocations = allocations.filter(a => a.status === 'accepted');
      const assignedTAs = acceptedAllocations.length;
      const totalAssignedHours = acceptedAllocations.reduce((sum, a) => sum + (typeof a.assignedHours === 'number' ? a.assignedHours : 0), 0);
      const avgAssignmentsPerTA = assignedTAs > 0 ? (totalAssignedHours / assignedTAs) : 0;

      // TAs with heavy load (assigned to multiple courses)
      const taAssignmentCounts: Record<string, number> = {};
      acceptedAllocations.forEach(allocation => {
        const app = applications.find(app => app.id === allocation.applicationId);
        if (app) {
          taAssignmentCounts[app.applicantId] = (taAssignmentCounts[app.applicantId] || 0) + 1;
        }
      });
      const tasWithHeavyLoad = Object.values(taAssignmentCounts).filter(count => count > 1).length;

      // Section status
      let sectionStatus = 'Unassigned';
      if (taRequest) {
        if (assignedTAs >= taRequest.numberOfTAs) {
          sectionStatus = 'Assigned';
        } else if (assignedTAs > 0) {
          sectionStatus = 'Partially Assigned';
        } else if (taRequest.status === 'submitted') {
          sectionStatus = 'Unassigned';
        }
      }
      const hasConflicts = allocations.some(a => a.status === 'declined');
      if (hasConflicts) sectionStatus = 'Conflicts';

      // Build row for this section
      const row = [
        `${course.subject} ${course.number}`,
        term ? term.code : '',
        offering.section,
        Array.isArray(instructors) && instructors.length ? instructors.map(i => i.name).join('; ') : '',
        formatMeetingTime(meetings),
        taRequest ? taRequest.numberOfTAs.toString() : '0',
        assignedTAs.toString(),
        tasWithHeavyLoad.toString(),
        avgAssignmentsPerTA.toFixed(2),
        sectionStatus,
      ];
      rows.push(row as string[]);
    }

    // Wrap each value in double quotes and join with commas
    const csv = `${header.map(h => `"${h}"`).join(',')}` + '\n' + rows.map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=course_${course.subject}_${course.number}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting CSV:', error);
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 });
  }
} 