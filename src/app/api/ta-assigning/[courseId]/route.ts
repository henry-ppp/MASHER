// TODO: Extend this API to return lab sections for the course (with section code, day, time, and room) by distinguishing lab meetings in the courseMeetings table.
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
    
    if (!payload || !payload.roles.includes('ta_scheduler')) { // Edit as needed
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
    // Fetch meetings for all offerings
    const offeringIds = offerings.map(o => o.id);
    const meetings = await db.query.courseMeetings.findMany({
      where: inArray(schema.courseMeetings.offeringId, offeringIds),
    });
    // Map offeringId to section code
    const offeringIdToSection = Object.fromEntries(
      offerings.map(o => [o.id, o.section])
    );
    // Filter for lab sections (section starts with 'L')
    const labSections = offerings
      .filter(o => o.section && o.section[0].toUpperCase() === 'L')
      .map(o => {
        // Get all meetings for this offering
        const sectionMeetings = meetings.filter(m => m.offeringId === o.id);
        // For each meeting, return a lab section object
        return sectionMeetings.map(m => ({
          section: o.section,
          dayOfWeek: m.dayOfWeek,
          startTime: m.startTime,
          endTime: m.endTime,
          offeringId: o.id,
        }));
      })
      .flat();
    // For now, treat all meetings as lectures (could be split by type if schema supports)
    const lectures = formatMeetingTimes(meetings, 'lecture');
    const labs = 'TBD'; // If you add a type field, filter for labs
    // Fetch instructor
    const instructor = await db.query.instructors.findFirst({
      where: eq(schema.instructors.courseOfferingId, offerings[0].id),
    });
    // Fetch TA request for this offering
    const taRequest = await db.query.taRequests.findFirst({
      where: eq(schema.taRequests.offeringId, offerings[0].id),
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
    // Remove references to 'offering' and 'term' that are now undefined
    // For the info object, set instructor and term to 'Unknown' or 'TBD' if not available
    const info = {
      id: offerings[0].id, // Add offeringId for export functionality
      title: `${course.subject} ${course.number}: ${course.title}`,
      instructor: 'Unknown', // Could be improved by fetching instructor for a relevant offering
      lectures,
      lab: labs,
      term: 'TBD',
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
        offeringId: null, // Not available in this context
      };
    });
    // Compose calendar events (optional, for schedule)
    const calendarEvents = [];
    // TODO: Populate from course meetings if available
    return NextResponse.json({ info, taList, calendarEvents, labs: labSections });
  } catch (error) {
    console.error('Error fetching course info:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 