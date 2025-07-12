import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

export async function GET(req: Request) {
  try {
    const url = new URL(req.url);
    const courseId = url.searchParams.get('courseId');
    
    console.log('GET /api/calendar/meetings - courseId:', courseId);
    
    if (!courseId) {
      return NextResponse.json(
        { error: 'Course ID is required' },
        { status: 400 }
      );
    }
    
    // Join course meetings with offerings, courses, and terms
    const meetings = await db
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
    
    console.log(`Found ${meetings.length} course meetings for courseId: ${courseId}`);
    return NextResponse.json({ meetings });
  } catch (error) {
    console.error('Error fetching course meetings:', error);
    return NextResponse.json(
      { error: 'Failed to fetch course meetings', meetings: [] },
      { status: 500 }
    );
  }
} 