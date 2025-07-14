import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';

function formatMeetingTime(meetings: any[]): string {
  if (!meetings.length) return '';
  // Group by type (lecture/lab/other)
  const typeMap: Record<string, any[]> = {};
  meetings.forEach(m => {
    const type = m.type || 'other';
    if (!typeMap[type]) typeMap[type] = [];
    typeMap[type].push(m);
  });
  return Object.entries(typeMap)
    .map(([type, meetings]) => {
      const times = meetings.map(m => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][m.dayOfWeek]} ${m.startTime}-${m.endTime}`).join('; ');
      return `${type.charAt(0).toUpperCase() + type.slice(1)}: ${times}`;
    })
    .join(' | ');
}

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const offeringId = searchParams.get('offeringId');
    if (!offeringId) {
      return NextResponse.json({ error: 'Missing offeringId' }, { status: 400 });
    }

    // Fetch offering
    const offering = await db.query.courseOfferings.findFirst({
      where: eq(schema.courseOfferings.id, offeringId),
    });
    if (!offering) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    // Fetch course
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, offering.courseId),
    });
    // Fetch term
    const term = await db.query.terms.findFirst({
      where: eq(schema.terms.id, offering.termId),
    });
    // Fetch instructors
    const instructors = await db.query.instructors.findMany({
      where: eq(schema.instructors.courseOfferingId, offeringId),
    });

    // Fetch meetings
    const meetings = await db.query.courseMeetings.findMany({
      where: eq(schema.courseMeetings.offeringId, offeringId),
    });

    // Fetch TA request
    const taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offeringId),
    });
    // Fetch applications and allocations
    const applications = taRequest
      ? await db.query.taApplications.findMany({ where: eq(schema.taApplications.requestId, taRequest.id) })
      : [];
    const appIds = applications.map(a => String(a.id));
    // Fetch all allocations, then filter in JS
    const allAllocations = await db.query.taAllocations.findMany({});
    const allocations = appIds.length
      ? allAllocations.filter(a => appIds.includes(String(a.applicationId)))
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
    // Course status
    let courseStatus = 'Unassigned';
    if (taRequest) {
      if (assignedTAs >= taRequest.numberOfTAs) {
        courseStatus = 'Assigned';
      } else if (assignedTAs > 0) {
        courseStatus = 'Partially Assigned';
      } else if (taRequest.status === 'submitted') {
        courseStatus = 'Unassigned';
      }
    }
    const hasConflicts = allocations.some(a => a.status === 'declined');
    if (hasConflicts) courseStatus = 'Conflicts';

    // CSV header and row
    const header = [
      'Course',
      'Term',
      'Section',
      'Instructor',
      'Lecture and lab times',
      'TAs requested',
      'TAs assigned',
      'TAs with heavy load',
      'Assignments per TA',
      'Course status',
    ];
    const row = [
      course && 'subject' in course && 'number' in course ? `${course.subject} ${course.number}` : '',
      term && 'code' in term ? term.code : '',
      offering.section,
      Array.isArray(instructors) && instructors.length ? instructors.map(i => i.name).join('; ') : '',
      formatMeetingTime(meetings),
      taRequest ? taRequest.numberOfTAs : '0',
      assignedTAs.toString(),
      tasWithHeavyLoad.toString(),
      avgAssignmentsPerTA.toFixed(2),
      courseStatus,
    ];
    // Wrap each value in double quotes and join with commas
    const csv = `${header.map(h => `"${h}"`).join(',')}` + '\n' + `${row.map(v => `"${v}"`).join(',')}`;
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=course_${offeringId}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting CSV:', error);
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 });
  }
} 