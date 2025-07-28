import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications } from '@/db/schema';
import { availabilityBlocks } from '@/db/schema/availability';
import { eq, and, or } from 'drizzle-orm';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ taId: string }> }
) {
  try {
    const { taId } = await params;
    console.log('🔍 [DEBUG] Availability API called for TA ID:', taId);

    // Get availability blocks for the TA
    const availabilityData = await db
      .select({
        id: availabilityBlocks.id,
        dayOfWeek: availabilityBlocks.dayOfWeek,
        startTime: availabilityBlocks.startTime,
        endTime: availabilityBlocks.endTime,
      })
      .from(availabilityBlocks)
      .innerJoin(taApplications, eq(availabilityBlocks.applicationId, taApplications.id))
      .innerJoin(users, eq(taApplications.applicantId, users.id))
      .innerJoin(roles, and(eq(users.id, roles.userId), or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))))
      .where(eq(users.id, taId))
      .orderBy(availabilityBlocks.dayOfWeek, availabilityBlocks.startTime);

    console.log('🔍 [DEBUG] Availability query result for TA:', taId, ':', availabilityData);

    return NextResponse.json(availabilityData);
  } catch (error) {
    console.error('❌ [DEBUG] Failed to fetch TA availability:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TA availability' },
      { status: 500 }
    );
  }
} 