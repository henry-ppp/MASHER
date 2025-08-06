import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamAssignments, finalExamSchedules, finalExamUnavailability, courseOfferings, courses, users, taAllocations, taApplications } from '@/db/schema';
import { eq, and, sql } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// GET: Fetch all TA assignments with related data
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
    const termId = searchParams.get('termId');
    const scheduleId = searchParams.get('scheduleId');

    // Build query based on filters - simplified to debug
    const assignments = await db
      .select({
        id: finalExamAssignments.id,
        scheduleId: finalExamAssignments.scheduleId,
        taId: finalExamAssignments.taId,
        taAllocationId: finalExamAssignments.taAllocationId,
        status: finalExamAssignments.status,
        assignedBy: finalExamAssignments.assignedBy,
        assignedAt: finalExamAssignments.assignedAt,
        confirmedAt: finalExamAssignments.confirmedAt,
        createdAt: finalExamAssignments.createdAt,
        updatedAt: finalExamAssignments.updatedAt,
        // TA details only for now
        taName: users.preferredName,
        taEmail: users.ubcEmail,
      })
      .from(finalExamAssignments)
      .innerJoin(users, eq(finalExamAssignments.taId, users.id))
      .where(scheduleId ? eq(finalExamAssignments.scheduleId, scheduleId) : undefined);



    return NextResponse.json({
      success: true,
      assignments: assignments.map(assignment => ({
        ...assignment,
        assignedAt: assignment.assignedAt?.toISOString(),
        confirmedAt: assignment.confirmedAt?.toISOString(),
        createdAt: assignment.createdAt?.toISOString(),
        updatedAt: assignment.updatedAt?.toISOString(),
      }))
    });

  } catch (error) {
    console.error('Error fetching TA assignments:', error);
    console.error('Error details:', {
      message: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : 'No stack trace'
    });
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

// POST: Create new TA assignment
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

    const { scheduleId, taId, taAllocationId } = await request.json();

    if (!scheduleId || !taId || !taAllocationId) {
      return NextResponse.json({ error: 'Missing required fields: scheduleId, taId, taAllocationId' }, { status: 400 });
    }

    // Check if TA is already assigned to this schedule
    const existingAssignment = await db
      .select()
      .from(finalExamAssignments)
      .where(and(
        eq(finalExamAssignments.scheduleId, scheduleId),
        eq(finalExamAssignments.taId, taId)
      ))
      .limit(1);

    if (existingAssignment.length > 0) {
      return NextResponse.json({ error: 'TA is already assigned to this exam schedule' }, { status: 409 });
    }

    // Create the assignment
    const newAssignment = await db.insert(finalExamAssignments).values({
      scheduleId,
      taId,
      taAllocationId,
      status: 'assigned',
      assignedBy: payload.id,
      assignedAt: new Date(),
    }).returning();

    return NextResponse.json({
      success: true,
      message: 'TA assigned successfully',
      assignment: newAssignment[0]
    });

  } catch (error) {
    console.error('Error creating TA assignment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 