import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamUnavailability, finalExamSchedules, taApplications, taAllocations, taRequests, courseOfferings, terms, users } from '@/db/schema';
import { eq, and, inArray, desc } from 'drizzle-orm';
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

    // Get all final exam unavailability submissions with user and term details
    const submissions = await db
      .select()
      .from(finalExamUnavailability);

    // Get all users
    const allUsers = await db.select().from(users);

    // Get all terms
    const allTerms = await db.select().from(terms);

    // Group submissions by user and term
    const groupedSubmissions = submissions.reduce((acc, submission) => {
      const key = `${submission.userId}-${submission.termId}`;
      const user = allUsers.find(u => u.id === submission.userId);
      const term = allTerms.find(t => t.id === submission.termId);
      
      if (!acc[key]) {
        acc[key] = {
          id: key,
          userId: submission.userId,
          userName: user?.preferredName || user?.legalFirst || 'Unknown User',
          userEmail: user?.ubcEmail || 'unknown@email.com',
          termId: submission.termId,
          termName: term?.name || 'Unknown Term',
          examPeriodStart: term?.endDate ? new Date(term.endDate.getTime() - (14 * 24 * 60 * 60 * 1000)).toISOString() : '',
          examPeriodEnd: term?.endDate ? term.endDate.toISOString() : '',
          unavailableSlots: [],
          isConfirmed: submission.isConfirmed,
          createdAt: submission.createdAt?.toISOString() || '',
          updatedAt: submission.updatedAt?.toISOString() || '',
        };
      }

      // Add this slot to the user's unavailable slots
      console.log('Raw submission start:', submission.start, typeof submission.start);
      console.log('Raw submission end:', submission.end, typeof submission.end);
      
      acc[key].unavailableSlots.push({
        start: submission.start,
        end: submission.end,
        reason: submission.reason || ''
      });

      // Update timestamps to the latest
      if (submission.createdAt && (!acc[key].createdAt || submission.createdAt > new Date(acc[key].createdAt))) {
        acc[key].createdAt = submission.createdAt.toISOString();
      }
      if (submission.updatedAt && (!acc[key].updatedAt || submission.updatedAt > new Date(acc[key].updatedAt))) {
        acc[key].updatedAt = submission.updatedAt.toISOString();
      }

      return acc;
    }, {} as Record<string, any>);

    const submissionsList = Object.values(groupedSubmissions);

    return NextResponse.json({
      success: true,
      submissions: submissionsList
    });

  } catch (error) {
    console.error('Error fetching final exam submissions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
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

    const { termId, offeringId, start, end, location, notes } = await request.json();

    if (!termId || !offeringId || !start || !end) {
      return NextResponse.json({ error: 'Missing required fields: termId, offeringId, start, end' }, { status: 400 });
    }

    // Verify the offering exists and belongs to the term
    const offering = await db
      .select()
      .from(courseOfferings)
      .where(and(
        eq(courseOfferings.id, offeringId),
        eq(courseOfferings.termId, termId)
      ))
      .limit(1);

    if (offering.length === 0) {
      return NextResponse.json({ error: 'Course offering not found or does not belong to the specified term' }, { status: 404 });
    }

    // Check if a schedule already exists for this offering
    const existingSchedule = await db
      .select()
      .from(finalExamSchedules)
      .where(eq(finalExamSchedules.offeringId, offeringId))
      .limit(1);

    if (existingSchedule.length > 0) {
      return NextResponse.json({ error: 'A final exam schedule already exists for this course offering' }, { status: 409 });
    }

    // Create the final exam schedule
    const newSchedule = await db.insert(finalExamSchedules).values({
      termId,
      offeringId,
      start: new Date(start),
      end: new Date(end),
      location: location || null,
      notes: notes || null,
      createdBy: payload.id,
    }).returning();

    return NextResponse.json({
      success: true,
      message: 'Final exam schedule created successfully',
      schedule: newSchedule[0]
    });

  } catch (error) {
    console.error('Error creating final exam schedule:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 