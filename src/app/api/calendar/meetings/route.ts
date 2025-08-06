import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { taAllocations, taRequests, taApplications } from '@/db/schema/taFlow';
import { eq, and } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    const termId = url.searchParams.get('termId');
    const taId = url.searchParams.get('taId');
    
    console.log('GET /api/calendar/meetings - courseId:', courseId, 'termId:', termId, 'taId:', taId);
    
    if (!courseId && !termId) {
      return NextResponse.json(
        { error: 'Course ID or Term ID is required' },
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
        .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id));
      
      // Build where conditions
      let conditions = [eq(taApplications.applicantId, taId)];
      if (courseId) {
        conditions.push(eq(courses.id, courseId));
      }
      if (termId) {
        conditions.push(eq(terms.id, termId));
      }
      
      const meetings = await query.where(and(...conditions));
      console.log(`Found ${meetings.length} course meetings for taId: ${taId}${courseId ? ` and courseId: ${courseId}` : ''}${termId ? ` and termId: ${termId}` : ''}`);
      return NextResponse.json({ meetings });
    } else {
      // No TA filter - filter by course and/or term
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
        .innerJoin(terms, eq(courseOfferings.termId, terms.id));
      
      // Build where conditions
      let conditions = [];
      if (courseId) {
        conditions.push(eq(courses.id, courseId));
      }
      if (termId) {
        conditions.push(eq(terms.id, termId));
      }
      
      const meetings = await query.where(and(...conditions));
      console.log(`Found ${meetings.length} course meetings${courseId ? ` for courseId: ${courseId}` : ''}${termId ? ` for termId: ${termId}` : ''}`);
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