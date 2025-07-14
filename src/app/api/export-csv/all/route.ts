// Export all courses CSV
import { NextRequest } from 'next/server';
import { db, schema } from '@/db';
import { eq } from 'drizzle-orm';

function formatMeetingTime(meetings: any[]): string {
  if (!meetings.length) return '';
  return meetings
    .map(m => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][m.dayOfWeek]} ${m.startTime}-${m.endTime}`)
    .join('; ');
}

export async function GET(req: NextRequest) {
  try {
    // Fetch all course offerings
    const offerings = await db.query.courseOfferings.findMany({});
    // Prepare header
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
    for (const offering of offerings) {
      // Fetch course
      const course = await db.query.courses.findFirst({
        where: eq(schema.courses.id, offering.courseId as string),
      });
      // Fetch term
      const term = await db.query.terms.findFirst({
        where: eq(schema.terms.id, offering.termId as string),
      });
      // Fetch instructors
      const instructors = await db.query.instructors.findMany({
        where: eq(schema.instructors.courseOfferingId, offering.id as string),
      });
      // Fetch meetings
      const meetings = await db.query.courseMeetings.findMany({
        where: eq(schema.courseMeetings.offeringId, offering.id as string),
      });
      // Fetch TA request
      const taRequest = await db.query.taRequests.findFirst({
        where: eq(schema.taRequests.offeringId, offering.id as string),
      });
      // Fetch applications and allocations
      const applications = taRequest
        ? await db.query.taApplications.findMany({ where: eq(schema.taApplications.requestId, taRequest.id) })
        : [];
      const appIds = applications.map(a => String(a.id));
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
      // Build row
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
      rows.push(row as string[]);
    }
    // Wrap each value in double quotes and join with commas
    const csv = `${header.map(h => `"${h}"`).join(',')}` + '\n' + rows.map(row => row.map(v => `"${v}"`).join(',')).join('\n');
    return new Response(csv, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename=all_courses.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting all courses CSV:', error);
    return new Response('Failed to export all courses CSV', { status: 500 });
  }
} 