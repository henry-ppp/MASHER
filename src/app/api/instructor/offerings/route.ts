import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, courseOfferings, courses, terms } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    // Get instructor's course offerings
    const instructorOfferings = await db
      .select({
        id: courseOfferings.id,
        section: courseOfferings.section,
        seats: courseOfferings.seats,
        status: courseOfferings.status,
        startDate: courseOfferings.startDate,
        endDate: courseOfferings.endDate,
        course: {
          id: courses.id,
          subject: courses.subject,
          number: courses.number,
          title: courses.title,
          description: courses.description,
        },
        term: {
          id: terms.id,
          code: terms.code,
          name: terms.name,
          startDate: terms.startDate,
          endDate: terms.endDate,
        },
      })
      .from(instructors)
      .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .where(eq(instructors.userId, payload.userId));

    return NextResponse.json(instructorOfferings);
  } catch (error) {
    console.error('Error fetching instructor offerings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 