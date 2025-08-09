import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, courseOfferings, terms, courseMeetings } from '@/db/schema';
import { eq, lt, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const currentDate = new Date();

    // Get all courses
    const allCourses = await db.select().from(courses);

    // Get all course offerings with their terms (only for ended terms)
    const allOfferings = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.isDeleted, false));

    // Get all terms that have ended
    const endedTerms = await db
      .select()
      .from(terms)
      .where(lt(terms.endDate, currentDate))
      .orderBy(desc(terms.endDate));

    // Get all course meetings
    const allMeetings = await db.select().from(courseMeetings);

    // Filter offerings to only include those from ended terms
    const historicalOfferings = allOfferings.filter(offering => {
      const term = endedTerms.find(t => t.id === offering.termId);
      return term !== undefined;
    });

    // Group offerings by course and add related data
    const coursesWithRelations = allCourses.map(course => {
      const courseOfferings = historicalOfferings
        .filter(offering => offering.courseId === course.id)
        .map(offering => {
          const term = endedTerms.find(t => t.id === offering.termId);
          const meetings = allMeetings.filter(m => m.offeringId === offering.id);
          
          return {
            ...offering,
            course,
            term,
            meetings
          };
        });

      return {
        ...course,
        offerings: courseOfferings
      };
    });

    return NextResponse.json(coursesWithRelations);
  } catch (error) {
    console.error('Error fetching historical course hierarchy:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 