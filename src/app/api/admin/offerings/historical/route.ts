import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { courseOfferings, courses, terms } from '@/db/schema';
import { eq, lt, desc } from 'drizzle-orm';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET(request: NextRequest) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const currentDate = new Date();
    
    // Get all offerings from ended terms that aren't deleted
    const offerings = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.isDeleted, false));
    
    // Get all courses and terms that have ended
    const coursesData = await db.select().from(courses);
    const termsData = await db
      .select()
      .from(terms)
      .where(lt(terms.endDate, currentDate))
      .orderBy(desc(terms.endDate));

    // Map the data to include related course and term, but only for ended terms
    const offeringsWithRelations = offerings.map(offering => {
      const course = coursesData.find(c => c.id === offering.courseId);
      const term = termsData.find(t => t.id === offering.termId);

      if (!course || !term) {
        // If term is not found in termsData, it means the term hasn't ended
        return null;
      }

      return {
        ...offering,
        course,
        term
      };
    }).filter(Boolean); // Remove any null entries

    return NextResponse.json(offeringsWithRelations);
  } catch (error) {
    console.error('Error fetching historical offerings:', error);
    return NextResponse.json({ error: 'Failed to fetch historical offerings' }, { status: 500 });
  }
} 