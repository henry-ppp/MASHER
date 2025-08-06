import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamUnavailability, taApplications, taAllocations } from '@/db/schema';
import { verifyToken } from '@/lib/auth/jwt';
import { eq, and } from 'drizzle-orm';

interface UnavailableSlot {
  start: string; // Local time string (YYYY-MM-DD HH:MM:SS)
  end: string;   // Local time string (YYYY-MM-DD HH:MM:SS)
  reason?: string;
}

export async function POST(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    if (!payload || !payload.roles.includes('grad_student')) {
      return NextResponse.json({ 
        error: 'Access denied. Graduate student role required.' 
      }, { status: 403 });
    }

    const { termId, unavailableSlots } = await request.json();
    
    if (!termId || !Array.isArray(unavailableSlots)) {
      return NextResponse.json({ 
        error: 'Invalid request. termId and unavailableSlots array required.' 
      }, { status: 400 });
    }

    const userId = payload.id;

    // Verify user has offered TA application for this term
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
      return NextResponse.json({ 
        error: 'No offered TA application found. You must have an offered application to submit availability.' 
      }, { status: 400 });
    }

    // Verify user has accepted TA allocation for this term
    const allocation = await db
      .select({
        id: taAllocations.id,
        applicationId: taAllocations.applicationId,
        requestId: taAllocations.requestId
      })
      .from(taAllocations)
      .innerJoin(taApplications, eq(taAllocations.applicationId, taApplications.id))
      .where(
        and(
          eq(taApplications.applicantId, userId),
          eq(taAllocations.status, 'accepted')
        )
      )
      .limit(1);

    if (allocation.length === 0) {
      return NextResponse.json({ 
        error: 'No accepted TA allocation found. You must have an accepted allocation to submit availability.' 
      }, { status: 400 });
    }

    const taApplication = application[0];
    const taAllocation = allocation[0];

    // Clear existing unavailability entries for this user and term
    await db
      .delete(finalExamUnavailability)
      .where(
        and(
          eq(finalExamUnavailability.userId, userId),
          eq(finalExamUnavailability.termId, termId)
        )
      );

    // Insert new unavailability entries
    if (unavailableSlots.length > 0) {
      const unavailabilityEntries = unavailableSlots.map((slot: UnavailableSlot) => {
        // Parse local time strings directly
        const startDate = new Date(slot.start);
        const endDate = new Date(slot.end);
        
        return {
          userId,
          termId,
          taApplicationId: taApplication.id,
          taAllocationId: taAllocation.id,
          start: startDate,
          end: endDate,
          reason: slot.reason || null,
          isConfirmed: true, // Mark as confirmed when saved
          createdAt: new Date(),
          updatedAt: new Date(),
        };
      });

      await db.insert(finalExamUnavailability).values(unavailabilityEntries);
    }

    return NextResponse.json({
      success: true,
      message: `Final exam availability saved successfully. ${unavailableSlots.length} unavailable time slots recorded.`,
      slotsCount: unavailableSlots.length
    });

  } catch (error) {
    console.error('Error saving final exam availability:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}