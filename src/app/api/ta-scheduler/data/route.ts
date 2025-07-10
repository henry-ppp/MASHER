import { NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray, sql, and, count } from 'drizzle-orm';

// Helper to get the current term code (hardcoded for demo)
const CURRENT_TERM_CODE = '2025W1';

// Modular fetch functions
async function fetchOfferingsWithData() {
  try {
    return await db
      .select({
        courseId: schema.courses.id, // Add course UUID
        offeringId: schema.courseOfferings.id,
        courseCode: sql<string>`(${schema.courses.subject} || ' ' || ${schema.courses.number})`.as('courseCode'),
        courseTitle: schema.courses.title,
        section: schema.courseOfferings.section,
        termCode: schema.terms.code,
        instructorName: schema.instructors.name,
        seats: schema.courseOfferings.seats,
        status: schema.courseOfferings.status,
      })
      .from(schema.courseOfferings)
      .innerJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
      .innerJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .leftJoin(schema.instructors, eq(schema.courseOfferings.id, schema.instructors.courseOfferingId));
  } catch (error) {
    console.error('Error fetching offerings:', error);
    return [];
  }
}

async function fetchTARequests(offeringIds: string[]) {
  if (!offeringIds.length) return [];
  try {
    return await db
      .select({
        id: schema.taRequests.id,
        offeringId: schema.taRequests.offeringId,
        numberOfTAs: schema.taRequests.numberOfTAs,
        totalHours: schema.taRequests.totalHours,
        status: schema.taRequests.status,
      })
      .from(schema.taRequests)
      .where(inArray(schema.taRequests.offeringId, offeringIds));
  } catch (error) {
    console.error('Error fetching TA requests:', error);
    return [];
  }
}

async function fetchTAApplications(requestIds: string[]) {
  if (!requestIds.length) return [];
  try {
    return await db
      .select({
        id: schema.taApplications.id,
        requestId: schema.taApplications.requestId,
        applicantId: schema.taApplications.applicantId,
        status: schema.taApplications.status,
      })
      .from(schema.taApplications)
      .where(inArray(schema.taApplications.requestId, requestIds));
  } catch (error) {
    console.error('Error fetching TA applications:', error);
    return [];
  }
}

async function fetchTAAllocations(appIds: string[]) {
  if (!appIds.length) return [];
  try {
    return await db
      .select({
        id: schema.taAllocations.id,
        applicationId: schema.taAllocations.applicationId,
        assignedHours: schema.taAllocations.assignedHours,
        status: schema.taAllocations.status,
      })
      .from(schema.taAllocations)
      .where(inArray(schema.taAllocations.applicationId, appIds));
  } catch (error) {
    console.error('Error fetching TA allocations:', error);
    return [];
  }
}

// Refactored getCourseData
async function getCourseData() {
  try {
    const offeringsWithData = await fetchOfferingsWithData();
    const offeringIds = offeringsWithData.map(o => o.offeringId);

    const requests = await fetchTARequests(offeringIds);
    const requestIds = requests.map(r => r.id);

    const applications = await fetchTAApplications(requestIds);
    const appIds = applications.map(a => a.id);

    const allocations = await fetchTAAllocations(appIds);

    // Combine data for each offering
    return offeringsWithData.map(offering => {
      const request = requests.find(r => r.offeringId === offering.offeringId);
      const offeringApplications = applications.filter(a => {
        const req = requests.find(r => r.id === a.requestId);
        return req && req.offeringId === offering.offeringId;
      });
      const offeringAllocations = allocations.filter(a => 
        offeringApplications.some(app => app.id === a.applicationId)
      );

      // Calculate metrics
      const acceptedAllocations = offeringAllocations.filter(a => a.status === 'accepted');
      const assignedTAs = acceptedAllocations.length;
      const totalAssignedHours = acceptedAllocations.reduce((sum, a) => sum + a.assignedHours, 0);
      const avgAssignmentsPerTA = assignedTAs > 0 ? (totalAssignedHours / assignedTAs) : 0;
      
      // Calculate TAs with heavy load (TAs assigned to multiple courses)
      const taAssignmentCounts: Record<string, number> = {};
      acceptedAllocations.forEach(allocation => {
        const app = offeringApplications.find(app => app.id === allocation.applicationId);
        if (app) {
          taAssignmentCounts[app.applicantId] = (taAssignmentCounts[app.applicantId] || 0) + 1;
        }
      });
      const tasWithHeavyLoad = Object.values(taAssignmentCounts).filter(count => count > 1).length;
      
      // Determine course status
      let courseStatus = 'Unassigned';
      if (request) {
        if (assignedTAs >= request.numberOfTAs) {
          courseStatus = 'Assigned';
        } else if (assignedTAs > 0) {
          courseStatus = 'Partially Assigned';
        } else if (request.status === 'submitted') {
          courseStatus = 'Unassigned';
        }
      }

      // Check for conflicts (simplified - could be enhanced)
      const hasConflicts = offeringAllocations.some(a => a.status === 'declined');

      return {
        id: offering.courseId, // Add UUID to each course object
        course: offering.courseCode,
        term: offering.termCode,
        section: offering.section,
        tasRequested: request?.numberOfTAs || 0,
        tasAssigned: assignedTAs,
        tasWithHeavyLoad,
        avgSectionsPerTA: avgAssignmentsPerTA,
        courseStatus: hasConflicts ? 'Conflicts' : courseStatus,
        offeringId: offering.offeringId,
        totalHoursRequested: request?.totalHours || 0,
        totalHoursAssigned: totalAssignedHours,
      };
    });
  } catch (error) {
    console.error('Error in getCourseData:', error);
    return [];
  }
}

export async function GET() {
  try {
    const courseData = await getCourseData();

    return NextResponse.json({ courseData });
  } catch (error) {
    console.error('Error fetching TA scheduler data:', error);
    return NextResponse.json(
      { error: 'Failed to fetch data' },
      { status: 500 }
    );
  }
} 