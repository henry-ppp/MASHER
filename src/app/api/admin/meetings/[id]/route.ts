import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseMeetings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { offeringId, dayOfWeek, startTime, endTime } = await req.json();
    if (!offeringId || !dayOfWeek || !startTime || !endTime) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const updated = await db
      .update(courseMeetings)
      .set({
        offeringId,
        dayOfWeek,
        startTime,
        endTime,
      })
      .where(eq(courseMeetings.id, params.id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
  }

    return NextResponse.json(updated[0], { status: 200 });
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

    const deleted = await db
      .delete(courseMeetings)
      .where(eq(courseMeetings.id, params.id))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Meeting not found' }, { status: 404 });
    }

    return NextResponse.json(deleted[0], { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/meetings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}
