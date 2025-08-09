import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, gte, lt } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(req: NextRequest) {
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

    // Get query parameters
    const { searchParams } = new URL(req.url);
    const termCode = searchParams.get('term');
    const courseId = searchParams.get('courseId');

    // Build the query to get assigned sections and TAs
    let query = db
      .select({
        // Course info
        courseId: schema.courses.id,
        subject: schema.courses.subject,
        number: schema.courses.number,
        title: schema.courses.title,
        
        // Offering info
        offeringId: schema.courseOfferings.id,
        section: schema.courseOfferings.section,
        seats: schema.courseOfferings.seats,
        offeringStatus: schema.courseOfferings.status,
        
        // Term info
        termCode: schema.terms.code,
        termName: schema.terms.name,
        termStartDate: schema.terms.startDate,
        termEndDate: schema.terms.endDate,
        
        // Request info
        requestId: schema.taRequests.id,
        requestedTAs: schema.taRequests.numberOfTas,
        requestedHours: schema.taRequests.totalHours,
        
        // Assignment counts
        assignedTAs: schema.taAllocations.id, // We'll count this in the application
        assignedHours: schema.taAllocations.assignedHours,
        allocationStatus: schema.taAllocations.status,
      })
      .from(schema.courseOfferings)
      .leftJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
      .leftJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id))
      .leftJoin(schema.taRequests, eq(schema.courseOfferings.id, schema.taRequests.offeringId))
      .leftJoin(schema.taApplications, eq(schema.taRequests.id, schema.taApplications.requestId))
      .leftJoin(schema.taAllocations, eq(schema.taApplications.id, schema.taAllocations.applicationId));

    // Add filters
    const conditions = [];
    if (termCode) {
      conditions.push(eq(schema.terms.code, termCode));
    }
    if (courseId) {
      conditions.push(eq(schema.courses.id, courseId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query;

    // Process results to group by offering and calculate statistics
    const offeringsMap = new Map();

    results.forEach(row => {
      const key = `${row.offeringId}`;
      
      if (!offeringsMap.has(key)) {
        offeringsMap.set(key, {
          course: {
            id: row.courseId,
            subject: row.subject,
            number: row.number,
            title: row.title,
          },
          offering: {
            id: row.offeringId,
            section: row.section,
            seats: row.seats,
            status: row.offeringStatus,
          },
          term: {
            code: row.termCode,
            name: row.termName,
            startDate: row.termStartDate,
            endDate: row.termEndDate,
          },
          request: {
            id: row.requestId,
            requestedTAs: row.requestedTAs,
            requestedHours: row.requestedHours,
          },
          assignments: {
            assignedTAs: 0,
            assignedHours: 0,
            acceptedAllocations: [],
          }
        });
      }

      const offering = offeringsMap.get(key);
      
      // Count accepted allocations
      if (row.allocationStatus === 'accepted') {
        offering.assignments.assignedTAs++;
        offering.assignments.assignedHours += row.assignedHours || 0;
        offering.assignments.acceptedAllocations.push({
          id: row.assignedTAs, // This is actually the allocation ID
          assignedHours: row.assignedHours,
          status: row.allocationStatus,
        });
      }
    });

    const offerings = Array.from(offeringsMap.values());

    // Calculate assignment status for each offering
    offerings.forEach(offering => {
      const { requestedTAs, requestedHours } = offering.request;
      const { assignedTAs, assignedHours } = offering.assignments;
      
      offering.assignments.status = 
        assignedTAs >= requestedTAs ? 'Fully Assigned' :
        assignedTAs > 0 ? 'Partially Assigned' : 'No TAs Assigned';
      
      offering.assignments.tasNeeded = Math.max(0, requestedTAs - assignedTAs);
      offering.assignments.hoursNeeded = Math.max(0, requestedHours - assignedHours);
    });

    // Calculate summary statistics
    const summary = {
      totalOfferings: offerings.length,
      fullyAssigned: offerings.filter(o => o.assignments.status === 'Fully Assigned').length,
      partiallyAssigned: offerings.filter(o => o.assignments.status === 'Partially Assigned').length,
      noTAsAssigned: offerings.filter(o => o.assignments.status === 'No TAs Assigned').length,
      totalAssignedTAs: offerings.reduce((sum, o) => sum + o.assignments.assignedTAs, 0),
      totalAssignedHours: offerings.reduce((sum, o) => sum + o.assignments.assignedHours, 0),
      totalRequestedTAs: offerings.reduce((sum, o) => sum + (o.request.requestedTAs || 0), 0),
      totalRequestedHours: offerings.reduce((sum, o) => sum + (o.request.requestedHours || 0), 0),
    };

    return NextResponse.json({
      summary,
      offerings: offerings.sort((a, b) => {
        // Sort by term (newest first), then by course, then by section
        const termComparison = new Date(b.term.startDate).getTime() - new Date(a.term.startDate).getTime();
        if (termComparison !== 0) return termComparison;
        
        const courseComparison = `${a.course.subject}${a.course.number}`.localeCompare(`${b.course.subject}${b.course.number}`);
        if (courseComparison !== 0) return courseComparison;
        
        return a.offering.section.localeCompare(b.offering.section);
      })
    });

  } catch (error) {
    console.error('Error fetching assigned sections:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 