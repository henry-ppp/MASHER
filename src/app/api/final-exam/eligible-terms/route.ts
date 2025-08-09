import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms, taApplications, taAllocations, taRequests, courseOfferings } from '@/db/schema';
import { eq, and, gte, lte } from 'drizzle-orm';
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
    
    if (!payload || !payload.roles.includes('grad_student')) {
      return NextResponse.json({ error: 'Access denied. Graduate student role required.' }, { status: 403 });
    }

    const userId = payload.id;
    const currentDate = new Date();

    // Get all terms that have exam periods in the future
    const allTerms = await db
      .select()
      .from(terms)
      .where(gte(terms.endDate, currentDate)) // Only current and future terms
      .orderBy(terms.startDate);

    const eligibleTerms = [];

    // Check eligibility for each term
    for (const term of allTerms) {
      // Check if user has an offered TA application for this term
      const application = await db
        .select()
        .from(taApplications)
        .where(
          and(
            eq(taApplications.applicantId, userId),
            eq(taApplications.status, 'offered')
          )
        )
        .limit(1);

      if (application.length === 0) {
        continue; // No offered application
      }

      // Check if user has at least one accepted TA allocation for this term
      const allocations = await db
        .select()
        .from(taAllocations)
        .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
        .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
        .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
        .where(
          and(
            eq(taApplications.applicantId, userId),
            eq(courseOfferings.termId, term.id),
            eq(taAllocations.status, 'accepted')
          )
        );

      if (allocations.length > 0) {
        eligibleTerms.push({
          id: term.id,
          name: term.name,
          code: term.code,
          startDate: term.startDate.toISOString(),
          endDate: term.endDate.toISOString(),
          examPeriodStart: new Date(term.endDate.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString(), // 2 weeks before term end
          examPeriodEnd: term.endDate.toISOString(),
        });
      }
    }

    return NextResponse.json({
      success: true,
      terms: eligibleTerms,
      totalTerms: allTerms.length,
      eligibleTermsCount: eligibleTerms.length,
    });

  } catch (error) {
    console.error('Error fetching eligible terms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 