import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseMeetings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
import type { courseMeetings as CourseMeetingsType } from '@/db/schema/academic';

type MeetingUpdate = Partial<Pick<typeof CourseMeetingsType, 'dayOfWeek' | 'startTime' | 'endTime'>>;

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { dayOfWeek, startTime, endTime } = await req.json();
    const updateData: MeetingUpdate = {};
    if (dayOfWeek !== undefined) updateData.dayOfWeek = dayOfWeek;
    if (startTime  !== undefined) updateData.startTime = startTime;
    if (endTime    !== undefined) updateData.endTime   = endTime;

    // First check if meeting exists
    const existing = await db
      .select()
      .from(courseMeetings)
      .where(eq(courseMeetings.id, params.id));

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    }

    const updated = await db
      .update(courseMeetings)
      .set(updateData)
      .where(eq(courseMeetings.id, params.id))
      .returning();

    const m = updated[0];
    return NextResponse.json({
      ...m,
      startTime: m.startTime.toString(),
      endTime:   m.endTime.toString(),
    }, { status: 200 });
  } catch (err) {
    console.error(`PUT /api/admin/meetings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // First check if meeting exists
    const existing = await db
      .select()
      .from(courseMeetings)
      .where(eq(courseMeetings.id, params.id));

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    }

    const deleted = await db
      .delete(courseMeetings)
      .where(eq(courseMeetings.id, params.id))
      .returning();

    const m = deleted[0];
    return NextResponse.json({
      ...m,
      startTime: m.startTime.toString(),
      endTime:   m.endTime.toString(),
    }, { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/meetings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
