import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamSchedules } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function DELETE(
  request: NextRequest,
  { params }: { params: { scheduleId: string } }
) {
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

    const { scheduleId } = params;

    if (!scheduleId) {
      return NextResponse.json({ error: 'Schedule ID is required' }, { status: 400 });
    }

    // Delete the final exam schedule
    const deletedSchedule = await db
      .delete(finalExamSchedules)
      .where(eq(finalExamSchedules.id, scheduleId))
      .returning();

    if (deletedSchedule.length === 0) {
      return NextResponse.json({ error: 'Schedule not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      message: 'Final exam schedule deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting final exam schedule:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 