import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { taAllocations, taRequests, taApplications } from '@/db/schema/taFlow';
import { eq, and } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    const taId = url.searchParams.get('taId');
    
    console.log('GET /api/calendar/meetings - courseId:', courseId, 'taId:', taId);
    
    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // If taId is provided, filter by TA assignments
    if (taId) {
      // Join through taAllocations → taRequests → courseOfferings to get TA assignments
      const query = db
        .select({
          id: courseMeetings.id,
          offeringId: courseMeetings.offeringId,
          dayOfWeek: courseMeetings.dayOfWeek,
          startTime: courseMeetings.startTime,
          endTime: courseMeetings.endTime,
          courseId: courseOfferings.courseId,
          courseSubject: courses.subject,
          courseNumber: courses.number,
          courseTitle: courses.title,
          offeringSection: courseOfferings.section,
          termCode: terms.code,
          termName: terms.name,
          termStartDate: terms.startDate,
          termEndDate: terms.endDate,
        })
        .from(courseMeetings)
        .innerJoin(courseOfferings, eq(courseMeetings.offeringId, courseOfferings.id))
        .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
        .innerJoin(terms, eq(courseOfferings.termId, terms.id))
        .innerJoin(taRequests, eq(courseOfferings.id, taRequests.offeringId))
        .innerJoin(taAllocations, eq(taRequests.id, taAllocations.requestId))
        .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
        .where(and(eq(courses.id, courseId), eq(taApplications.applicantId, taId)));
      
      const meetings = await query;
      console.log(`Found ${meetings.length} course meetings for courseId: ${courseId} and taId: ${taId}`);
      return NextResponse.json({ meetings });
    } else {
      // No TA filter - just filter by course
      const query = db
        .select({
          id: courseMeetings.id,
          offeringId: courseMeetings.offeringId,
          dayOfWeek: courseMeetings.dayOfWeek,
          startTime: courseMeetings.startTime,
          endTime: courseMeetings.endTime,
          courseId: courseOfferings.courseId,
          courseSubject: courses.subject,
          courseNumber: courses.number,
          courseTitle: courses.title,
          offeringSection: courseOfferings.section,
          termCode: terms.code,
          termName: terms.name,
          termStartDate: terms.startDate,
          termEndDate: terms.endDate,
        })
        .from(courseMeetings)
        .innerJoin(courseOfferings, eq(courseMeetings.offeringId, courseOfferings.id))
        .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
        .innerJoin(terms, eq(courseOfferings.termId, terms.id))
        .where(eq(courses.id, courseId));
      
      const meetings = await query;
      console.log(`Found ${meetings.length} course meetings for courseId: ${courseId}`);
      return NextResponse.json({ meetings });
    }
  } catch (error) {
    console.error('Error fetching course meetings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch course meetings', meetings: [] },
      { status: 500 }
    );
  }
} 