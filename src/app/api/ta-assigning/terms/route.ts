import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, desc, gte, lte } from 'drizzle-orm';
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
    
    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('instructor'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler or Instructor role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const showAll = searchParams.get('showAll') === 'true';
    const currentDate = new Date();

    let termsWithOfferings;

    if (showAll) {
      // Get ALL terms when showAll is true
      termsWithOfferings = await db
        .select({
          id: schema.terms.id,
          code: schema.terms.code,
          name: schema.terms.name,
          startDate: schema.terms.startDate,
          endDate: schema.terms.endDate,
          offeringId: schema.courseOfferings.id, // We'll count this
          offeringStatus: schema.courseOfferings.status,
          offeringIsDeleted: schema.courseOfferings.isDeleted,
        })
        .from(schema.terms)
        .leftJoin(schema.courseOfferings, eq(schema.terms.id, schema.courseOfferings.termId))
        .orderBy(desc(schema.terms.startDate));
    } else {
      // Get only terms with open course offerings when showAll is false
      termsWithOfferings = await db
        .select({
          id: schema.terms.id,
          code: schema.terms.code,
          name: schema.terms.name,
          startDate: schema.terms.startDate,
          endDate: schema.terms.endDate,
          offeringId: schema.courseOfferings.id, // We'll count this
          offeringStatus: schema.courseOfferings.status,
          offeringIsDeleted: schema.courseOfferings.isDeleted,
        })
        .from(schema.terms)
        .innerJoin(schema.courseOfferings, eq(schema.terms.id, schema.courseOfferings.termId))
        .where(
          and(
            eq(schema.courseOfferings.status, 'open'),
            eq(schema.courseOfferings.isDeleted, false)
          )
        )
        .orderBy(desc(schema.terms.startDate));
    }

    // Group by term and count offerings
    const termMap = new Map();
    
    for (const row of termsWithOfferings) {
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
      
      // Only count valid offerings
      if (showAll) {
        // For showAll=true, check if offering exists and is valid
        if (row.offeringId && row.offeringStatus === 'open' && row.offeringIsDeleted === false) {
          termMap.get(row.id).offeringCount++;
        }
      } else {
        // For showAll=false, all offerings are already filtered as valid
        if (row.offeringId) {
          termMap.get(row.id).offeringCount++;
        }
      }
    }

    // Debug: Log the raw data to see what's happening
    console.log('Raw termsWithOfferings:', termsWithOfferings.slice(0, 5));
    console.log('TermMap after counting:', Array.from(termMap.entries()).slice(0, 3));

    const allTerms = Array.from(termMap.values())
      .sort((a, b) => {
        // Priority: Current > Upcoming > Past
        if (a.isCurrent && !b.isCurrent) return -1;
        if (!a.isCurrent && b.isCurrent) return 1;
        if (a.isUpcoming && !b.isUpcoming) return -1;
        if (!a.isUpcoming && b.isUpcoming) return 1;
        
        // Within same category:
        if (a.isCurrent && b.isCurrent) {
          // Current terms: sort by start date (most recent first)
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        }
        if (a.isUpcoming && b.isUpcoming) {
          // Upcoming terms: sort by start date (nearest future first)
          return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
        }
        if (a.isPast && b.isPast) {
          // Past terms: sort by start date (most recent past first)
          return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
        }
        
        return 0;
      });

    // Debug: Log current date and term classifications
    console.log('Terms API Debug:', {
      currentDate,
      showAll,
      totalTerms: allTerms.length,
      termClassifications: allTerms.map(term => ({
        name: term.name,
        startDate: term.startDate,
        endDate: term.endDate,
        isCurrent: term.isCurrent,
        isUpcoming: term.isUpcoming,
        isPast: term.isPast
      }))
    });

    // Separate terms into recent and past
    const recentTerms = allTerms.filter(term => term.isCurrent || term.isUpcoming);
    const pastTerms = allTerms.filter(term => term.isPast);

    // Smart filtering: show current + next 2 terms by default, or all if requested
    let filteredRecentTerms = recentTerms;
    let filteredPastTerms = pastTerms;
    
    if (!showAll) {
      // Show current term + next 2 upcoming terms
      filteredRecentTerms = recentTerms.slice(0, 3);
      
      // If no current/upcoming terms, show the most recent past term
      if (filteredRecentTerms.length === 0) {
        filteredRecentTerms = pastTerms.slice(0, 1);
        filteredPastTerms = []; // Don't show past terms separately if we're using them as recent
      } else {
        // When showing recent terms, show only the most recent past term
        filteredPastTerms = pastTerms.slice(0, 1);
      }
    }

    console.log('Final filtered terms:', {
      recent: filteredRecentTerms.length,
      past: filteredPastTerms.length
    });

    return NextResponse.json({
      recentTerms: filteredRecentTerms,
      pastTerms: filteredPastTerms,
      totalTerms: allTerms.length,
      hasMoreTerms: !showAll && allTerms.length > (filteredRecentTerms.length + filteredPastTerms.length),
      currentTerm: allTerms.find(term => term.isCurrent) || null,
    });
  } catch (error) {
    console.error('Error fetching terms for TA assigning:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 