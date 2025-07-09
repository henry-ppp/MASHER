import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

function formatMeetingTimes(meetings: any[], type: 'lecture' | 'lab') {
  // For now, treat all as lectures; you can enhance this with a 'type' field if available
  if (!meetings.length) return 'TBD';
  // Group by dayOfWeek
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return meetings
    .map(m => `${days[m.dayOfWeek]}: ${m.startTime.slice(0,5)}–${m.endTime.slice(0,5)}`)
    .join(', ');
}

export async function GET(req: NextRequest, { params }: { params: { courseId: string } }) {
  try {
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    const { courseId } = params;
    // Fetch course and offerings
    const course = await db.query.courses.findFirst({
      where: eq(schema.courses.id, courseId),
    });
    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }
    // Fetch offerings for this course
    const offerings = await db.query.courseOfferings.findMany({
      where: eq(schema.courseOfferings.courseId, courseId),
    });
    if (!offerings.length) {
      return NextResponse.json({ error: 'No offerings found for this course' }, { status: 404 });
    }
    // For simplicity, use the first offering (could be extended for multi-term)
    const offering = offerings[0];
    // Fetch term
    const term = await db.query.terms.findFirst({
      where: eq(schema.terms.id, offering.termId),
    });
    // Fetch meetings for this offering
    const meetings = await db.query.courseMeetings.findMany({
      where: eq(schema.courseMeetings.offeringId, offering.id),
    });
    // For now, treat all meetings as lectures (could be split by type if schema supports)
    const lectures = formatMeetingTimes(meetings, 'lecture');
    const labs = 'TBD'; // If you add a type field, filter for labs
    // Fetch instructor
    const instructor = await db.query.instructors.findFirst({
      where: eq(schema.instructors.courseOfferingId, offering.id),
    });
    // Fetch TA request for this offering
    const taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offering.id),
    });
    // Fetch TA applications with user data for this request
    let taApplicationsWithUsers = [];
    if (taRequest) {
      taApplicationsWithUsers = await db
        .select({
          applicationId: schema.taApplications.id,
          applicantId: schema.taApplications.applicantId,
          status: schema.taApplications.status,
          appliedAt: schema.taApplications.appliedAt,
          cvUrl: schema.taApplications.cvUrl,
          coverLetter: schema.taApplications.coverLetter,
          // User data
          userId: schema.users.id,
          firstName: schema.users.legalFirst,
          lastName: schema.users.legalLast,
          preferredName: schema.users.preferredName,
          email: schema.users.ubcEmail,
          phone: schema.users.phone,
          isVerified: schema.users.isVerified,
          createdAt: schema.users.createdAt,
        })
        .from(schema.taApplications)
        .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
        .where(eq(schema.taApplications.requestId, taRequest.id));
    }
    
    // Fetch TA allocations for these applications
    let taAllocations = [];
    if (taApplicationsWithUsers.length) {
      const appIds = taApplicationsWithUsers.map(a => a.applicationId);
      taAllocations = await db.query.taAllocations.findMany({
        where: inArray(schema.taAllocations.applicationId, appIds),
      });
    }
    // Compose response
    const info = {
      title: `${course.subject} ${course.number}: ${course.title}`,
      instructor: instructor?.name || 'Unknown',
      lectures,
      lab: labs,
      term: term?.code || 'TBD',
      taAssigned: taAllocations.filter(a => a.status === 'accepted').length,
      hoursAssigned: taAllocations.filter(a => a.status === 'accepted').reduce((sum, a) => sum + (a.assignedHours || 0), 0),
    };
    // Compose TA list (optional, for panel)
    const taList = taApplicationsWithUsers.map(app => {
      const allocation = taAllocations.find(a => a.applicationId === app.applicationId);
      
      // Calculate member duration
      const memberSince = new Date(app.createdAt);
      const now = new Date();
      const monthsSince = Math.floor((now.getTime() - memberSince.getTime()) / (1000 * 60 * 60 * 24 * 30));
      const memberDuration = monthsSince < 1 ? 'Less than 1 month' : 
                            monthsSince < 12 ? `${monthsSince} month${monthsSince !== 1 ? 's' : ''}` :
                            `${Math.floor(monthsSince / 12)} year${Math.floor(monthsSince / 12) !== 1 ? 's' : ''}`;

      return {
        id: app.applicantId, // Use applicantId as id for remove functionality
        name: app.preferredName || (app.firstName && app.lastName ? `${app.firstName} ${app.lastName}` : app.email || 'Unknown TA'),
        email: app.email,
        phone: app.phone,
        isVerified: app.isVerified,
        memberDuration,
        hoursAssigned: allocation?.assignedHours || 0,
        status: app.status,
        cvUrl: app.cvUrl,
        coverLetter: app.coverLetter,
        isAssigned: allocation?.status === 'accepted',
        offeringId: offering.id, // Include offeringId for assign/unassign functionality
      };
    });
    // Compose calendar events (optional, for schedule)
    const calendarEvents = [];
    // TODO: Populate from course meetings if available
    return NextResponse.json({ info, taList, calendarEvents });
  } catch (error) {
    console.error('Error fetching course info:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 