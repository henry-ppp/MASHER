import { NextResponse } from 'next/server';
import { NextRequest } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, desc, ne } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// Fetch all course data with TA requests and allocations
async function fetchCoursesWithData() {
  try {
    return await db
      .select({
        courseId: schema.courses.id,
        courseCode: schema.courses.subject,
        courseNumber: schema.courses.number,
        courseTitle: schema.courses.title,
        offeringId: schema.courseOfferings.id,
        section: schema.courseOfferings.section,
        termCode: schema.terms.code,
        termName: schema.terms.name,
        instructorName: schema.instructors.name,
        instructorAssigned: schema.instructors.id, // Track if instructor is assigned
        // TA request data
        taRequestId: schema.taRequests.id,
        taRequestStatus: schema.taRequests.status,
        numberOfTAs: schema.taRequests.numberOfTAs,
        totalHours: schema.taRequests.totalHours,
        // TA allocation data
        applicationId: schema.taApplications.id,
        allocationId: schema.taAllocations.id,
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
        // TA user data
        taUserId: schema.users.id,
        taFirstName: schema.users.legalFirst,
        taLastName: schema.users.legalLast,
      })
      .from(schema.courses)
      .innerJoin(schema.courseOfferings, eq(schema.courses.id, schema.courseOfferings.courseId))
      .innerJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .leftJoin(schema.instructors, eq(schema.courseOfferings.id, schema.instructors.courseOfferingId))
      .leftJoin(schema.taRequests, and(
        eq(schema.courseOfferings.id, schema.taRequests.offeringId),
        eq(schema.taRequests.isDeleted, false),
        ne(schema.taRequests.status, 'cancelled')
      ))
      .leftJoin(schema.taAllocations, eq(schema.taRequests.id, schema.taAllocations.requestId))
      .leftJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .where(
        and(
          eq(schema.courseOfferings.status, 'open'),
          eq(schema.courseOfferings.isDeleted, false)
        )
      );
  } catch (error) {
    console.error('Error fetching courses with data:', error);
    return [];
  }
}

// Calculate heavy workload for TAs
function calculateHeavyWorkload(coursesWithData: any[]) {
  // Build TA statistics
  const taStats: Record<string, { hours: number; offerings: Set<string>; sections: number }> = {};
  
  // Process all accepted allocations to build TA stats
  for (const row of coursesWithData) {
    if (row.allocationId && row.allocationStatus === 'accepted' && row.taUserId) {
      const taId = row.taUserId;
      if (!taStats[taId]) {
        taStats[taId] = { hours: 0, offerings: new Set(), sections: 0 };
      }
      taStats[taId].hours += row.assignedHours || 0;
      taStats[taId].offerings.add(row.offeringId);
      taStats[taId].sections += 1;
    }
  }

  // Calculate average section count
  const allSectionCounts = Object.values(taStats).map(stat => stat.sections);
  const avgSectionCount = allSectionCounts.length > 0 ? 
    allSectionCounts.reduce((a, b) => a + b, 0) / allSectionCounts.length : 0;

  // Identify TAs with heavy workload (meet at least 2 of 3 criteria)
  const heavyWorkloadTAs = new Set<string>();
  for (const [taId, stat] of Object.entries(taStats)) {
    let criteriaMet = 0;
    if (stat.hours > 12) criteriaMet++;
    if (stat.offerings.size >= 3) criteriaMet++;
    if (stat.sections > 1.5 * avgSectionCount) criteriaMet++;
    if (criteriaMet >= 2) {
      heavyWorkloadTAs.add(taId);
    }
  }

  return { taStats, heavyWorkloadTAs };
}

// Main function to get course data
async function getCourseData() {
  try {
    const coursesWithData = await fetchCoursesWithData();
    
    // Calculate heavy workload
    const { taStats, heavyWorkloadTAs } = calculateHeavyWorkload(coursesWithData);
    
    // Group by offering (course + term + section) to show individual offerings
    const courseMap = new Map();
    
    for (const row of coursesWithData) {
      const offeringKey = `${row.courseCode} ${row.courseNumber} - ${row.termCode} ${row.section}`;
      
      if (!courseMap.has(offeringKey)) {
        courseMap.set(offeringKey, {
          id: row.courseId,
          offeringId: row.offeringId,
          course: `${row.courseCode} ${row.courseNumber}`,
          title: row.courseTitle,
          term: row.termCode,
          section: row.section,
          sections: [],
          totalTasRequested: 0,
          totalTasAssigned: 0,
          totalTasWithHeavyLoad: 0,
          totalHoursRequested: 0,
          totalHoursAssigned: 0,
          courseStatus: 'Unassigned',
          hasConflicts: false,
          assignedTAIds: new Set(), // Track unique TAs assigned to this offering
          processedRequests: new Set(), // Track which requests we've already counted
          instructorAssigned: false, // Track if instructor is assigned to this offering
          hasTARequest: false, // Track if TA request exists for this offering
        });
      }
      
      const course = courseMap.get(offeringKey);
      
      // Track instructor assignment status
      if (row.instructorAssigned) {
        course.instructorAssigned = true;
      }
      
      // Track TA request status
      if (row.taRequestId) {
        course.hasTARequest = true;
      }
      
      // Add section if not already present
      const sectionExists = course.sections.some((s: any) => s.offeringId === row.offeringId);
      if (!sectionExists && row.offeringId) {
        course.sections.push({
          offeringId: row.offeringId,
          section: row.section,
          instructorName: row.instructorName || 'Unassigned',
          tasRequested: row.numberOfTAs || 0,
          tasAssigned: 0, // Will be calculated below
          tasWithHeavyLoad: 0,
          hoursRequested: row.totalHours || 0,
          hoursAssigned: 0, // Will be calculated below
          status: 'Unassigned'
        });
      }
      
      // Update totals - only count once per request to avoid duplication
      if (row.taRequestId && !course.processedRequests.has(row.taRequestId)) {
        course.totalTasRequested += row.numberOfTAs || 0;
        course.totalHoursRequested += row.totalHours || 0;
        course.processedRequests.add(row.taRequestId);
        
        // Update section data for this request
        const section = course.sections.find((s: any) => s.offeringId === row.offeringId);
        if (section) {
          section.tasRequested = row.numberOfTAs || 0;
          section.hoursRequested = row.totalHours || 0;
        }
      }
      
      // Count accepted allocations
      if (row.allocationId && row.allocationStatus === 'accepted') {
        course.totalTasAssigned += 1;
        course.totalHoursAssigned += row.assignedHours || 0;
        
        // Track unique TAs assigned to this course
        if (row.taUserId) {
          course.assignedTAIds.add(row.taUserId);
        }
        
        // Update section data
        const section = course.sections.find((s: any) => s.offeringId === row.offeringId);
        if (section) {
          section.tasAssigned += 1;
          section.hoursAssigned += row.assignedHours || 0;
        }
      }
      
      // Check for conflicts
      if (row.allocationId && row.allocationStatus === 'declined') {
        course.hasConflicts = true;
        const section = course.sections.find((s: any) => s.offeringId === row.offeringId);
        if (section) {
          section.status = 'Conflicts';
        }
      }
    }

    // Calculate course status and finalize data
    const courseData = Array.from(courseMap.values()).map(course => {
      // Calculate TAs with heavy workload for this course
      let tasWithHeavyLoad = 0;
      course.assignedTAIds.forEach((taId: string) => {
        if (heavyWorkloadTAs.has(taId)) {
          tasWithHeavyLoad++;
        }
      });

      // Determine overall course status based on instructor assignment and TA requests
      let courseStatus = 'Unassigned';
      
      if (!course.instructorAssigned) {
        courseStatus = 'Instructor not assigned';
      } else if (!course.hasTARequest) {
        courseStatus = 'Pending TA request';
      } else if (course.totalTasAssigned > course.totalTasRequested && course.totalTasRequested > 0) {
        courseStatus = 'Over Assigned';
      } else if (course.totalTasAssigned >= course.totalTasRequested && course.totalTasRequested > 0) {
        courseStatus = 'Assigned';
      } else if (course.totalTasAssigned > 0) {
        courseStatus = 'Partially Assigned';
      } else {
        courseStatus = 'Unassigned';
      }
      
      if (course.hasConflicts) {
        courseStatus = 'Conflicts';
      }

      // Update section statuses
      course.sections.forEach((section: any) => {
        if (section.status !== 'Conflicts') {
          if (section.tasAssigned >= section.tasRequested && section.tasRequested > 0) {
            section.status = 'Assigned';
          } else if (section.tasAssigned > 0) {
            section.status = 'Partially Assigned';
          } else {
            section.status = 'Unassigned';
          }
        }
      });

      // Calculate average sections per TA (number of sections divided by number of TAs)
      const avgSectionsPerTA = course.totalTasAssigned > 0 ? 
        (course.sections.length / course.totalTasAssigned) : 0;

      return {
        id: course.id,
        offeringId: course.offeringId,
        course: course.course, // Just the course name (e.g., "CPSC 110")
        title: course.title,
        term: course.term,
        section: course.section, // Keep for internal use but not displayed
        tasRequested: course.totalTasRequested,
        tasAssigned: course.totalTasAssigned,
        tasWithHeavyLoad: tasWithHeavyLoad,
        avgSectionsPerTA: avgSectionsPerTA,
        courseStatus: courseStatus,
        totalHoursRequested: course.totalHoursRequested,
        totalHoursAssigned: course.totalHoursAssigned,
        sections: course.sections, // Include all sections for export
        instructorAssigned: course.instructorAssigned,
        hasTARequest: course.hasTARequest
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