import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { terms } from '@/db/schema';
import { lt } from 'drizzle-orm';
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
    
    if (!payload || (!payload.roles.includes('admin') && !payload.roles.includes('super_admin'))) {
      return NextResponse.json({ error: 'Access denied. Admin role required.' }, { status: 403 });
    }

    const currentDate = new Date();

    // Get all terms that have ended (end date is in the past)
    const endedTerms = await db
      .select({
        id: terms.id,
        code: terms.code,
        name: terms.name,
        startDate: terms.startDate,
        endDate: terms.endDate,
        applicationDeadline: terms.applicationDeadline,
      })
      .from(terms)
      .where(lt(terms.endDate, currentDate)) // Only terms that have ended
      .orderBy(terms.endDate); // Order by end date, most recent first

    return NextResponse.json({
      success: true,
      terms: endedTerms.map(term => ({
        ...term,
        startDate: term.startDate.toISOString(),
        endDate: term.endDate.toISOString(),
        applicationDeadline: term.applicationDeadline?.toISOString() || null,
      })),
      totalCount: endedTerms.length,
    });

  } catch (error) {
    console.error('Error fetching ended terms:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 