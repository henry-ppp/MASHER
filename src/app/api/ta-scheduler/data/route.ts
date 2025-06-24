import { NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray, sql } from 'drizzle-orm';

// Helper to get the current term code (hardcoded for demo)
const CURRENT_TERM_CODE = '2024W1';

async function getTermSummary() {
  // Get the current term
  const [term] = await db.select().from(schema.terms).where(eq(schema.terms.code, CURRENT_TERM_CODE));
  if (!term) return { totalTAs: 0, avgAssign: '0', unassigned: 0, heavy: 0 };

  // Get all offerings for the term
  const offerings = await db.select().from(schema.courseOfferings).where(eq(schema.courseOfferings.termId, term.id));
  const offeringIds = offerings.map(o => o.id);

  // Get all TA requests for these offerings
  const requests = await db.select().from(schema.taRequests).where(inArray(schema.taRequests.offeringId, offeringIds));
  const requestIds = requests.map(r => r.id);

  // Get all applications for these requests
  const applications = await db.select().from(schema.taApplications).where(inArray(schema.taApplications.requestId, requestIds));
  const appIds = applications.map(a => a.id);
  
  // Get all allocations for these applications
  const allocations = await db.select().from(schema.taAllocations).where(inArray(schema.taAllocations.applicationId, appIds));

  // Total TAs assigned (unique applicantIds in accepted allocations)
  const acceptedAllocations = allocations.filter(a => a.status === 'accepted');
  const acceptedAppIds = acceptedAllocations.map(a => a.applicationId);
  const acceptedApps = applications.filter(a => acceptedAppIds.includes(a.id));
  const uniqueTAs = new Set(acceptedApps.map(a => a.applicantId));
  const totalTAs = uniqueTAs.size;

  // Avg. Assign-per Student (total accepted assignments / unique TAs)
  const avgAssign = totalTAs > 0 ? (acceptedAllocations.length / totalTAs).toFixed(1) : '0';

  // Unassigned Courses (offerings with no accepted allocations)
  const assignedOfferingIds = requests
    .filter(r => acceptedAllocations.some(a => {
      const app = applications.find(app => app.id === a.applicationId);
      return app && app.requestId === r.id;
    }))
    .map(r => r.offeringId);
  const unassigned = offerings.length - new Set(assignedOfferingIds).size;

  // Students w. Heavy Workloads (TAs with > 1 accepted assignment)
  const taAssignmentCounts: Record<string, number> = {};
  acceptedApps.forEach(a => {
    taAssignmentCounts[a.applicantId] = (taAssignmentCounts[a.applicantId] || 0) + 1;
  });
  const heavy = Object.values(taAssignmentCounts).filter(count => count > 1).length;

  return {
    totalTAs,
    avgAssign,
    unassigned,
    heavy,
  };
}

async function getCourseData() {
  // Get the current term
  const [term] = await db.select().from(schema.terms).where(eq(schema.terms.code, CURRENT_TERM_CODE));
  if (!term) return [];

  // Get all offerings with course and instructor info
  const offeringsWithData = await db
    .select({
      offeringId: schema.courseOfferings.id,
      courseCode: sql<string>`${schema.courses.subject}${schema.courses.number}`,
      courseTitle: schema.courses.title,
      section: schema.courseOfferings.section,
      instructorName: schema.instructors.name,
      seats: schema.courseOfferings.seats,
      status: schema.courseOfferings.status,
    })
    .from(schema.courseOfferings)
    .innerJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
    .leftJoin(schema.instructors, eq(schema.courseOfferings.id, schema.instructors.courseOfferingId))
    .where(eq(schema.courseOfferings.termId, term.id));

  // Get TA requests for these offerings
  const offeringIds = offeringsWithData.map(o => o.offeringId);
  const requests = await db
    .select({
      offeringId: schema.taRequests.offeringId,
      numberOfTAs: schema.taRequests.numberOfTAs,
      totalHours: schema.taRequests.totalHours,
      status: schema.taRequests.status,
    })
    .from(schema.taRequests)
    .where(inArray(schema.taRequests.offeringId, offeringIds));

  // Get applications for these requests
  const requestIds = requests.map(r => r.offeringId);
  const applications = await db
    .select({
      id: schema.taApplications.id,
      requestId: schema.taApplications.requestId,
      applicantId: schema.taApplications.applicantId,
      status: schema.taApplications.status,
    })
    .from(schema.taApplications)
    .where(inArray(schema.taApplications.requestId, requestIds));

  // Get allocations for these applications
  const appIds = applications.map(a => a.id);
  const allocations = await db
    .select({
      applicationId: schema.taAllocations.applicationId,
      assignedHours: schema.taAllocations.assignedHours,
      status: schema.taAllocations.status,
    })
    .from(schema.taAllocations)
    .where(inArray(schema.taAllocations.applicationId, appIds));

  // Combine data for each offering
  return offeringsWithData.map(offering => {
    const request = requests.find(r => r.offeringId === offering.offeringId);
    const offeringApplications = applications.filter(a => a.requestId === offering.offeringId);
    const offeringAllocations = allocations.filter(a => 
      offeringApplications.some(app => app.id === a.applicationId)
    );

    // Calculate metrics
    const acceptedAllocations = offeringAllocations.filter(a => a.status === 'accepted');
    const assignedTAs = acceptedAllocations.length;
    const totalAssignedHours = acceptedAllocations.reduce((sum, a) => sum + a.assignedHours, 0);
    const avgAssignmentsPerTA = assignedTAs > 0 ? (totalAssignedHours / assignedTAs) : 0;
    
    // Determine course status
    let courseStatus = 'Unassigned';
    if (request) {
      if (assignedTAs >= request.numberOfTAs) {
        courseStatus = 'Assigned';
      } else if (assignedTAs > 0) {
        courseStatus = 'Partially Assigned';
      } else if (request.status === 'submitted') {
        courseStatus = 'Pending';
      }
    }

    // Check for conflicts (simplified - could be enhanced)
    const hasConflicts = offeringAllocations.some(a => a.status === 'declined');

    return {
      course: offering.courseCode,
      instructor: offering.instructorName || 'TBD',
      tas: String(assignedTAs),
      heavyLoad: assignedTAs > 3 ? 'Yes' : 'No',
      weeklyHours: totalAssignedHours,
      assignmentsPerTA: avgAssignmentsPerTA,
      courseStatus: hasConflicts ? 'Conflicts' : courseStatus,
      offeringId: offering.offeringId,
    };
  });
}

export async function GET() {
  try {
    const [summary, courseData] = await Promise.all([
      getTermSummary(),
      getCourseData()
    ]);

    return NextResponse.json({ summary, courseData });
  } catch (error) {
    console.error('Error fetching TA scheduler data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
} 