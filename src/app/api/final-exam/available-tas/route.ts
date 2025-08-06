import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamSchedules, finalExamUnavailability, courseOfferings, users, taAllocations, taApplications } from '@/db/schema';
import { eq, and, sql, or, not } from 'drizzle-orm';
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

    const { searchParams } = new URL(request.url);
    const scheduleId = searchParams.get('scheduleId');

    if (!scheduleId) {
      return NextResponse.json({ error: 'Schedule ID is required' }, { status: 400 });
    }

    // Get the exam schedule details
    const schedule = await db
      .select({
        id: finalExamSchedules.id,
        start: finalExamSchedules.start,
        end: finalExamSchedules.end,
        termId: finalExamSchedules.termId,
      })
      .from(finalExamSchedules)
      .where(eq(finalExamSchedules.id, scheduleId))
      .limit(1);

    if (schedule.length === 0) {
      return NextResponse.json({ error: 'Exam schedule not found' }, { status: 404 });
    }

    const examSchedule = schedule[0];

    // Get all TAs who have submitted unavailability for this term
    const tasWithUnavailability = await db
      .select({
        taId: users.id,
        taName: users.preferredName,
        taEmail: users.ubcEmail,
        allocationId: finalExamUnavailability.taAllocationId,
        applicationId: finalExamUnavailability.taApplicationId,
      })
      .from(users)
      .innerJoin(finalExamUnavailability, eq(users.id, finalExamUnavailability.userId))
      .where(eq(finalExamUnavailability.termId, examSchedule.termId))
      .groupBy(users.id, users.preferredName, users.ubcEmail, finalExamUnavailability.taAllocationId, finalExamUnavailability.taApplicationId);

    console.log('TAs with unavailability found:', tasWithUnavailability.length);
    console.log('Exam schedule:', {
      id: examSchedule.id,
      start: examSchedule.start,
      end: examSchedule.end,
      termId: examSchedule.termId
    });

    // Get unavailability for all TAs in this term
    const unavailability = await db
      .select({
        userId: finalExamUnavailability.userId,
        start: finalExamUnavailability.start,
        end: finalExamUnavailability.end,
      })
      .from(finalExamUnavailability)
      .where(eq(finalExamUnavailability.termId, examSchedule.termId));

    console.log('Unavailability records found:', unavailability.length);
    console.log('Unavailability data:', unavailability);

    // Group unavailability by user
    const unavailabilityByUser = unavailability.reduce((acc, slot) => {
      if (!acc[slot.userId]) {
        acc[slot.userId] = [];
      }
      acc[slot.userId].push({
        start: slot.start,
        end: slot.end,
      });
      return acc;
    }, {} as Record<string, Array<{ start: Date; end: Date }>>);

    // Check each TA for conflicts
    const availableTAs = tasWithUnavailability.map(ta => {
      const userUnavailability = unavailabilityByUser[ta.taId] || [];
      
      // Check if any unavailability overlaps with the exam schedule
      const hasConflict = userUnavailability.some(slot => {
        const slotStart = new Date(slot.start);
        const slotEnd = new Date(slot.end);
        const examStart = new Date(examSchedule.start);
        const examEnd = new Date(examSchedule.end);
        
        // Check for overlap
        return slotStart < examEnd && slotEnd > examStart;
      });

      return {
        ...ta,
        isAvailable: !hasConflict,
        conflicts: hasConflict ? userUnavailability.filter(slot => {
          const slotStart = new Date(slot.start);
          const slotEnd = new Date(slot.end);
          const examStart = new Date(examSchedule.start);
          const examEnd = new Date(examSchedule.end);
          return slotStart < examEnd && slotEnd > examStart;
        }).map(slot => ({
          start: slot.start.toISOString(),
          end: slot.end.toISOString(),
        })) : [],
      };
    });

    const finalAvailableTAs = availableTAs.filter(ta => ta.isAvailable);
    const finalUnavailableTAs = availableTAs.filter(ta => !ta.isAvailable);

    console.log('Final results:', {
      totalTAs: availableTAs.length,
      availableTAs: finalAvailableTAs.length,
      unavailableTAs: finalUnavailableTAs.length
    });

    return NextResponse.json({
      success: true,
      examSchedule: {
        id: examSchedule.id,
        start: examSchedule.start.toISOString(),
        end: examSchedule.end.toISOString(),
        termId: examSchedule.termId,
      },
      availableTAs: finalAvailableTAs,
      unavailableTAs: finalUnavailableTAs,
      totalTAs: availableTAs.length,
    });

  } catch (error) {
    console.error('Error fetching available TAs:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 