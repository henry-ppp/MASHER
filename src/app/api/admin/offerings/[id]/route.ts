import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseOfferings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { courseId, termId, section, seats, status, startDate, endDate, syllabusUrl } = await req.json();
    if (!courseId || !termId || !section || seats === undefined || seats === null || !status || !startDate || !endDate) {
      return NextResponse.json({ error: 'Missing required fields: courseId, termId, section, seats, status, startDate, and endDate are required' }, { status: 400 });
    }

    // Validate seats is not negative
    if (seats < 0) {
      return NextResponse.json({ error: 'Seats cannot be negative' }, { status: 400 });
    }

    const updated = await db
      .update(courseOfferings)
      .set({
        courseId,
        termId,
        section,
        seats,
        status,
        startDate,
        endDate,
        syllabusUrl,
      })
      .where(eq(courseOfferings.id, params.id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    return NextResponse.json(updated[0], { status: 200 });
  } catch (err) {
    console.error(`PUT /api/admin/offerings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const deleted = await db
      .delete(courseOfferings)
      .where(eq(courseOfferings.id, params.id))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    return NextResponse.json(deleted[0], { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/offerings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 