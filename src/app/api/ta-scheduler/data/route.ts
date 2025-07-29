import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { db, schema } from '@/db';
import { eq, inArray, sql, and, count } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// Helper to get the current term code (hardcoded for demo)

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
          hasConflicts: false,
          _acceptedAllocations: [], // For per-course heavy workload calculation
          _offeringApplications: [] // For per-course heavy workload calculation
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
      
      // Collect accepted allocations for this course (across all its sections)
      // We'll aggregate per-TA stats at the course level after all sections are processed
      if (!course._acceptedAllocations) course._acceptedAllocations = [];
      course._acceptedAllocations.push(...acceptedAllocations);
      if (!course._offeringApplications) course._offeringApplications = [];
      course._offeringApplications.push(...offeringApplications);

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
        tasWithHeavyLoad: 0, // This will be calculated after all sections are processed
        hoursRequested: request?.totalHours || 0,
        hoursAssigned: totalAssignedHours,
        status: hasConflicts ? 'Conflicts' : sectionStatus
      });

      // Aggregate course-level metrics
      course.totalTasRequested += request?.numberOfTAs || 0;
      course.totalTasAssigned += assignedTAs;
      course.totalTasWithHeavyLoad += 0; // This will be calculated after all sections are processed
      course.totalHoursRequested += request?.totalHours || 0;
      course.totalHoursAssigned += totalAssignedHours;
      course.hasConflicts = course.hasConflicts || hasConflicts;
    });

    // Compute global heavy workload TAs (summary card logic)
    // 1. Build global TA stats from all accepted allocations
    const globalTAStats: Record<string, { hours: number; offerings: Set<string>; sections: number }> = {};
    const appIdToApplicantGlobal = {};
    applications.forEach(app => {
      appIdToApplicantGlobal[app.id] = app.applicantId;
    });
    allocations.filter(a => a.status === 'accepted').forEach(alloc => {
      const applicantId = appIdToApplicantGlobal[alloc.applicationId];
      if (!applicantId) return;
      if (!globalTAStats[applicantId]) {
        globalTAStats[applicantId] = { hours: 0, offerings: new Set(), sections: 0 };
      }
      globalTAStats[applicantId].hours += alloc.assignedHours;
      globalTAStats[applicantId].offerings.add(alloc.requestId); // requestId is unique per offering
      globalTAStats[applicantId].sections += 1;
    });
    const allGlobalSectionCounts = Object.values(globalTAStats).map(stat => stat.sections);
    const avgGlobalSectionCount = allGlobalSectionCounts.length > 0 ? allGlobalSectionCounts.reduce((a, b) => a + b, 0) / allGlobalSectionCounts.length : 0;
    const heavyWorkloadTASet = new Set();
    for (const [taId, stat] of Object.entries(globalTAStats)) {
      let criteriaMet = 0;
      if (stat.hours > 12) criteriaMet++;
      if (stat.offerings.size >= 3) criteriaMet++;
      if (stat.sections > 1.5 * avgGlobalSectionCount) criteriaMet++;
      if (criteriaMet >= 2) heavyWorkloadTASet.add(taId);
    }

    // After all sections are processed, calculate tasWithHeavyLoad for the course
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

      // Calculate per-TA stats for heavy workload (scoped to this course)
      const taStats: Record<string, { hours: number; offerings: Set<string>; sections: number }> = {};
      // Map applicationId to applicantId for this course
      const appIdToApplicant = {};
      (course._offeringApplications || []).forEach(app => {
        appIdToApplicant[app.id] = app.applicantId;
      });
      (course._acceptedAllocations || []).forEach(alloc => {
        const applicantId = appIdToApplicant[alloc.applicationId];
        if (!applicantId) return;
        if (!taStats[applicantId]) {
          taStats[applicantId] = { hours: 0, offerings: new Set(), sections: 0 };
        }
        taStats[applicantId].hours += alloc.assignedHours;
        // Find offeringId via allocation's requestId (not available here, so just use section count)
        taStats[applicantId].offerings.add(alloc.requestId); // requestId is unique per offering in this context
        taStats[applicantId].sections += 1;
      });
      const allSectionCounts = Object.values(taStats).map(stat => stat.sections);
      const avgSectionCount = allSectionCounts.length > 0 ? allSectionCounts.reduce((a, b) => a + b, 0) / allSectionCounts.length : 0;
      let tasWithHeavyLoad = 0;
      for (const stat of Object.values(taStats)) {
        let criteriaMet = 0;
        if (stat.hours > 12) criteriaMet++;
        if (stat.offerings.size >= 3) criteriaMet++;
        if (stat.sections > 1.5 * avgSectionCount) criteriaMet++;
        if (criteriaMet >= 2) tasWithHeavyLoad++;
      }

      // Calculate average assignments per TA (for display)
      const avgAssignmentsPerTA = course.totalTasAssigned > 0 ? 
        (course.totalHoursAssigned / course.totalTasAssigned) : 0;

      // Find unique assigned TAs for this course
      const assignedTAIds = new Set();
      (course._offeringApplications || []).forEach(app => {
        assignedTAIds.add(app.applicantId);
      });
      // Count how many are in the global heavy workload set
      let tasWithHeavyLoadGlobal = 0;
      assignedTAIds.forEach(taId => {
        if (heavyWorkloadTASet.has(taId)) tasWithHeavyLoadGlobal++;
      });

      return {
        id: course.id,
        course: course.course,
        title: course.title,
        term: course.term,
        tasRequested: course.totalTasRequested,
        tasAssigned: course.totalTasAssigned,
        tasWithHeavyLoad: tasWithHeavyLoadGlobal, // now matches summary card logic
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
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin'))) {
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