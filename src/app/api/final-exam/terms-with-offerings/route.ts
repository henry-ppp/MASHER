import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms, courseOfferings } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('super_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler or Super Admin role required.' }, { status: 403 });
    }

    // Get terms that have course offerings and whose end date has passed
    const termsWithOfferings = await db
      .select({
        id: terms.id,
        code: terms.code,
        name: terms.name,
        startDate: terms.startDate,
        endDate: terms.endDate,
        applicationDeadline: terms.applicationDeadline,
        offeringCount: sql<number>`count(${courseOfferings.id})`.as('offering_count'),
      })
      .from(terms)
      .leftJoin(courseOfferings, eq(terms.id, courseOfferings.termId))
      .where(
        and(
          sql`${terms.endDate} >= now()`, // End date has NOT passed (current or future)
          sql`${courseOfferings.id} is not null` // Has at least one offering
        )
      )
      .groupBy(terms.id, terms.code, terms.name, terms.startDate, terms.endDate, terms.applicationDeadline)
      .orderBy(terms.endDate);

    // Convert dates to ISO strings and add exam period dates
    const formattedTerms = termsWithOfferings.map(term => ({
      ...term,
      startDate: term.startDate.toISOString(),
      endDate: term.endDate.toISOString(),
      applicationDeadline: term.applicationDeadline?.toISOString() || null,
      examPeriodStart: new Date(term.endDate.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks before term end
      examPeriodEnd: term.endDate.toISOString(),
    }));

    return NextResponse.json({
      success: true,
      terms: formattedTerms
    });

  } catch (error) {
    console.error('Error fetching terms with offerings:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 