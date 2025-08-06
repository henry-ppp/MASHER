import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin') && !payload.roles.includes('head_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler, Admin, or Head Admin role required.' }, { status: 403 });
    }

    const courseId = params.courseId;

    // Get terms that have offerings for this specific course
    const termsWithCourseOfferings = await db
      .select({
        id: schema.terms.id,
        code: schema.terms.code,
        name: schema.terms.name,
        startDate: schema.terms.startDate,
        endDate: schema.terms.endDate,
        offeringId: schema.courseOfferings.id,
        offeringStatus: schema.courseOfferings.status,
        offeringIsDeleted: schema.courseOfferings.isDeleted,
      })
      .from(schema.terms)
      .innerJoin(schema.courseOfferings, eq(schema.terms.id, schema.courseOfferings.termId))
      .where(
        and(
          eq(schema.courseOfferings.courseId, courseId),
          eq(schema.courseOfferings.status, 'open'),
          eq(schema.courseOfferings.isDeleted, false)
        )
      )
      .orderBy(desc(schema.terms.startDate));

    // Group by term and count offerings for this course
    const termMap = new Map();
    const currentDate = new Date();
    
    for (const row of termsWithCourseOfferings) {
      if (!termMap.has(row.id)) {
        termMap.set(row.id, {
          id: row.id,
          code: row.code,
          name: row.name,
          startDate: row.startDate,
          endDate: row.endDate,
          offeringCount: 0,
          isCurrent: currentDate >= row.startDate && currentDate <= row.endDate,
          isUpcoming: currentDate < row.startDate,
          isPast: currentDate > row.endDate,
        });
      }
      
      // Count offerings for this course
      if (row.offeringId) {
        termMap.get(row.id).offeringCount++;
      }
    }

    const courseTerms = Array.from(termMap.values())
      .sort((a, b) => {
        // Priority: Current > Upcoming > Past
        if (a.isCurrent && !b.isCurrent) return -1;
        if (!a.isCurrent && b.isCurrent) return 1;
        if (a.isUpcoming && !b.isUpcoming) return -1;
        if (!a.isUpcoming && b.isUpcoming) return 1;
        
        // Within same category, sort by start date (most recent first)
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      });

    return NextResponse.json({
      terms: courseTerms,
      totalTerms: courseTerms.length,
      currentTerm: courseTerms.find(term => term.isCurrent) || null,
    });
  } catch (error) {
    console.error('Error fetching terms for course:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 