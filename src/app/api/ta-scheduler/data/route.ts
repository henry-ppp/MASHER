import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray, sql, and, count } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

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
        applicantId: schema.taApplications.applicantId,
        status: schema.taApplications.status,
      })
      .from(schema.taApplications);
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
        requestId: schema.taAllocations.requestId,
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

// Refactored getCourseData - now groups by course instead of individual sections
async function getCourseData() {
  try {
    const offeringsWithData = await fetchOfferingsWithData();
    const offeringIds = offeringsWithData.map(o => o.offeringId);

    const requests = await fetchTARequests(offeringIds);
    const requestIds = requests.map(r => r.id);

    const applications = await fetchTAApplications(requestIds);
    const appIds = applications.map(a => a.id);

    const allocations = await fetchTAAllocations(appIds);

    // Group offerings by course
    const courseMap = new Map();
    
    offeringsWithData.forEach(offering => {
      const courseKey = offering.courseCode;
      if (!courseMap.has(courseKey)) {
        courseMap.set(courseKey, {
          id: offering.courseId,
          course: offering.courseCode,
          title: offering.courseTitle,
          term: offering.termCode,
          sections: [],
          totalTasRequested: 0,
          totalTasAssigned: 0,
          totalTasWithHeavyLoad: 0,
          totalHoursRequested: 0,
          totalHoursAssigned: 0,
          courseStatus: 'Unassigned',
          hasConflicts: false
        });
      }
      
      const course = courseMap.get(courseKey);
      const request = requests.find(r => r.offeringId === offering.offeringId);
      // Get applications for this offering through allocations
      const offeringApplications = applications.filter(a => {
        const allocation = allocations.find(alloc => alloc.applicationId === a.id);
        if (allocation) {
          const req = requests.find(r => r.id === allocation.requestId);
          return req && req.offeringId === offering.offeringId;
        }
        return false;
      });
      const offeringAllocations = allocations.filter(a => 
        offeringApplications.some(app => app.id === a.applicationId)
      );

      // Calculate metrics for this section
      const acceptedAllocations = offeringAllocations.filter(a => a.status === 'accepted');
      const assignedTAs = acceptedAllocations.length;
      const totalAssignedHours = acceptedAllocations.reduce((sum, a) => sum + a.assignedHours, 0);
      
      // Calculate TAs with heavy load for this section
      const taAssignmentCounts: Record<string, number> = {};
      acceptedAllocations.forEach(allocation => {
        const app = offeringApplications.find(app => app.id === allocation.applicationId);
        if (app) {
          taAssignmentCounts[app.applicantId] = (taAssignmentCounts[app.applicantId] || 0) + 1;
        }
      });
      const tasWithHeavyLoad = Object.values(taAssignmentCounts).filter(count => count > 1).length;
      
      // Determine section status
      let sectionStatus = 'Unassigned';
      if (request) {
        if (assignedTAs >= request.numberOfTAs) {
          sectionStatus = 'Assigned';
        } else if (assignedTAs > 0) {
          sectionStatus = 'Partially Assigned';
        } else if (request.status === 'submitted') {
          sectionStatus = 'Unassigned';
        }
      }
      const hasConflicts = offeringAllocations.some(a => a.status === 'declined');

      // Add section data
      course.sections.push({
        offeringId: offering.offeringId,
        section: offering.section,
        instructorName: offering.instructorName,
        tasRequested: request?.numberOfTAs || 0,
        tasAssigned: assignedTAs,
        tasWithHeavyLoad,
        hoursRequested: request?.totalHours || 0,
        hoursAssigned: totalAssignedHours,
        status: hasConflicts ? 'Conflicts' : sectionStatus
      });

      // Aggregate course-level metrics
      course.totalTasRequested += request?.numberOfTAs || 0;
      course.totalTasAssigned += assignedTAs;
      course.totalTasWithHeavyLoad += tasWithHeavyLoad;
      course.totalHoursRequested += request?.totalHours || 0;
      course.totalHoursAssigned += totalAssignedHours;
      course.hasConflicts = course.hasConflicts || hasConflicts;
    });

    // Convert to array and calculate course-level status
    const courseData = Array.from(courseMap.values()).map(course => {
      // Determine overall course status
      let courseStatus = 'Unassigned';
      if (course.totalTasAssigned >= course.totalTasRequested && course.totalTasRequested > 0) {
        courseStatus = 'Assigned';
      } else if (course.totalTasAssigned > 0) {
        courseStatus = 'Partially Assigned';
      }
      if (course.hasConflicts) {
        courseStatus = 'Conflicts';
      }

      // Calculate average assignments per TA
      const avgAssignmentsPerTA = course.totalTasAssigned > 0 ? 
        (course.totalHoursAssigned / course.totalTasAssigned) : 0;

      return {
        id: course.id,
        course: course.course,
        title: course.title,
        term: course.term,
        tasRequested: course.totalTasRequested,
        tasAssigned: course.totalTasAssigned,
        tasWithHeavyLoad: course.totalTasWithHeavyLoad,
        avgSectionsPerTA: avgAssignmentsPerTA,
        courseStatus: courseStatus,
        totalHoursRequested: course.totalHoursRequested,
        totalHoursAssigned: course.totalHoursAssigned,
        sections: course.sections // Include all sections for export
      };
    });

    return courseData;
  } catch (error) {
    console.error('Error in getCourseData:', error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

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