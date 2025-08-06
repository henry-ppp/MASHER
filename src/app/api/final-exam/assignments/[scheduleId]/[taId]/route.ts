import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamAssignments } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { scheduleId: string; taId: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('super_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler or Super Admin role required.' }, { status: 403 });
    }

    const { scheduleId, taId } = params;

    // Delete the assignment
    const deletedAssignment = await db
      .delete(finalExamAssignments)
      .where(
        and(
          eq(finalExamAssignments.scheduleId, scheduleId),
          eq(finalExamAssignments.taId, taId)
        )
      )
      .returning();

    if (deletedAssignment.length === 0) {
      return NextResponse.json({ error: 'Assignment not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'TA assignment removed successfully',
      deletedAssignment: deletedAssignment[0]
    });

  } catch (error) {
    console.error('Error removing TA assignment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}