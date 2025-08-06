import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, desc, ne, inArray } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

function formatMeetingTime(meetings: any[]): string {
  if (!meetings.length) return '';
  return meetings
    .map(m => `${['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][m.dayOfWeek]} ${m.startTime}-${m.endTime}`)
    .join('; ');
}

// Fetch all course data with TA requests and allocations (same logic as TA scheduler API)
async function fetchCoursesWithData(courseId: string, termId?: string) {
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
          eq(schema.courseOfferings.isDeleted, false),
          // Add course filter
          eq(schema.courses.id, courseId),
          // Add term filter if specified
          ...(termId && termId !== 'all' ? [eq(schema.terms.id, termId)] : [])
        )
      );
  } catch (error) {
    console.error('Error fetching courses with data:', error);
    return [];
  }
}

// Calculate heavy workload for TAs (same logic as TA scheduler API)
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

export async function GET(req: NextRequest) {
  try {
    // Verify authentication
    const authHeader = req.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('head_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler, Admin, or Head Admin role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const courseId = searchParams.get('courseId');
    const termId = searchParams.get('termId');
    console.log('Export API - CourseId:', courseId, 'TermId:', termId);
    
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

    // Fetch all course data using the same logic as TA scheduler API
    const coursesWithData = await fetchCoursesWithData(courseId, termId || undefined);
    console.log('Export API - Total courses with data:', coursesWithData.length);
    
    // Filter to only include data for the requested course
    const courseData = coursesWithData.filter(row => row.courseId === courseId);
    console.log('Export API - Filtered course data:', courseData.length);
    
    if (!courseData.length) {
      console.log('Export API - No course data found');
      return NextResponse.json({ error: 'No data found for this course' }, { status: 404 });
    }

    // Check if all offerings are in "Instructor not assigned" or "Pending TA request" status
    const hasInstructorAssigned = courseData.some(row => row.instructorAssigned);
    const hasTARequest = courseData.some(row => row.taRequestId);
    
    if (!hasInstructorAssigned) {
      return NextResponse.json({ error: 'No term summary available - instructor not assigned' }, { status: 404 });
    }
    
    if (!hasTARequest) {
      return NextResponse.json({ error: 'No term summary available - pending TA request' }, { status: 404 });
    }

    // Calculate heavy workload
    const { heavyWorkloadTAs } = calculateHeavyWorkload(coursesWithData);
    
    // Group by offering and calculate summary data
    const offeringMap = new Map();
    
    for (const row of courseData) {
      const offeringKey = row.offeringId;
      
      if (!offeringMap.has(offeringKey)) {
        offeringMap.set(offeringKey, {
          offeringId: row.offeringId,
          section: row.section,
          termCode: row.termCode,
          instructorName: row.instructorName || 'Unassigned',
          instructorAssigned: !!row.instructorAssigned,
          hasTARequest: false,
          totalTasRequested: 0,
          totalTasAssigned: 0,
          totalHoursRequested: 0,
          totalHoursAssigned: 0,
          tasWithHeavyLoad: 0,
          assignedTAIds: new Set(),
          processedRequests: new Set(),
          hasConflicts: false,
          meetings: []
        });
      }
      
      const offering = offeringMap.get(offeringKey);
      
      // Track TA request status
      if (row.taRequestId) {
        offering.hasTARequest = true;
      }
      
      // Update totals - only count once per request to avoid duplication
      if (row.taRequestId && !offering.processedRequests.has(row.taRequestId)) {
        offering.totalTasRequested += row.numberOfTAs || 0;
        offering.totalHoursRequested += row.totalHours || 0;
        offering.processedRequests.add(row.taRequestId);
      }
      
      // Count accepted allocations
      if (row.allocationId && row.allocationStatus === 'accepted') {
        offering.totalTasAssigned += 1;
        offering.totalHoursAssigned += row.assignedHours || 0;
        
        // Track unique TAs assigned to this offering
        if (row.taUserId) {
          offering.assignedTAIds.add(row.taUserId);
        }
      }
      
      // Check for conflicts
      if (row.allocationId && row.allocationStatus === 'declined') {
        offering.hasConflicts = true;
      }
    }

    // Fetch meetings for all offerings
    const offeringIds = Array.from(offeringMap.keys());
    const meetings = await db.query.courseMeetings.findMany({
      where: inArray(schema.courseMeetings.offeringId, offeringIds),
    });

    // Group meetings by offering
    const meetingsByOffering = new Map();
    for (const meeting of meetings) {
      if (!meetingsByOffering.has(meeting.offeringId)) {
        meetingsByOffering.set(meeting.offeringId, []);
      }
      meetingsByOffering.get(meeting.offeringId).push(meeting);
    }

    // CSV header
    const header = [
      'Course',
      'Term',
      'Section',
      'Instructor',
      'Meeting times',
      'TAs requested',
      'TAs assigned',
      'Hours requested',
      'Hours assigned',
      'TAs with heavy load',
      'Avg. sections per TA',
      'Course status',
    ];

    const rows: string[][] = [];

    // Process each offering
    for (const [offeringId, offering] of offeringMap) {
      // Calculate TAs with heavy workload for this offering
      let tasWithHeavyLoad = 0;
      offering.assignedTAIds.forEach((taId: string) => {
        if (heavyWorkloadTAs.has(taId)) {
          tasWithHeavyLoad++;
        }
      });

      // Determine course status (same logic as TA scheduler API)
      let courseStatus = 'Unassigned';
      
      if (!offering.instructorAssigned) {
        courseStatus = 'Instructor not assigned';
      } else if (!offering.hasTARequest) {
        courseStatus = 'Pending TA request';
      } else if (offering.totalTasAssigned > offering.totalTasRequested && offering.totalTasRequested > 0) {
        courseStatus = 'Over Assigned';
      } else if (offering.totalTasAssigned >= offering.totalTasRequested && offering.totalTasRequested > 0) {
        courseStatus = 'Assigned';
      } else if (offering.totalTasAssigned > 0) {
        courseStatus = 'Partially Assigned';
      } else {
        courseStatus = 'Unassigned';
      }
      
      if (offering.hasConflicts) {
        courseStatus = 'Conflicts';
      }

      // Calculate average sections per TA (number of sections divided by number of TAs)
      const avgSectionsPerTA = offering.totalTasAssigned > 0 ? 1 / offering.totalTasAssigned : 0;

      // Get meetings for this offering
      const offeringMeetings = meetingsByOffering.get(offeringId) || [];

      // Build row for this offering
      const row = [
        `${course.subject} ${course.number}`,
        offering.termCode || '',
        offering.section,
        offering.instructorName,
        formatMeetingTime(offeringMeetings),
        offering.totalTasRequested.toString(),
        offering.totalTasAssigned.toString(),
        offering.totalHoursRequested.toString(),
        offering.totalHoursAssigned.toString(),
        tasWithHeavyLoad.toString(),
        avgSectionsPerTA.toFixed(2),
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
        'Content-Disposition': `attachment; filename=course_${course.subject}_${course.number}.csv`,
      },
    });
  } catch (error) {
    console.error('Error exporting CSV:', error);
    return NextResponse.json({ error: 'Failed to export CSV' }, { status: 500 });
  }
} 