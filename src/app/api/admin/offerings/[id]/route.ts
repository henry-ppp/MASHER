import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseOfferings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
import { withUpdateAuditLog, withDeleteAuditLog } from '@/utils/withAuditLog';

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

    // Get the current offering state for audit logging
    const currentOffering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, params.id));

    if (currentOffering.length === 0) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    const auditResult = await withUpdateAuditLog(
      async () => {
        return await db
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
      },
      {
        id: user.userId,
        email: user.email,
        roles: user.roles,
        preferredName: user.username,
        legalFirstName: user.username
      },
      'course_offerings',
      {
        courseId,
        termId,
        section,
        seats,
        status,
        startDate,
        endDate,
        syllabusUrl,
        offeringId: params.id
      },
      currentOffering[0]
    );

    if (!auditResult.success) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json(auditResult.data[0], { status: 200 });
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

    // Get the current offering state for audit logging
    const currentOffering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, params.id));

    if (currentOffering.length === 0) {
      return NextResponse.json({ error: 'Offering not found' }, { status: 404 });
    }

    const auditResult = await withDeleteAuditLog(
      async () => {
        return await db
          .delete(courseOfferings)
          .where(eq(courseOfferings.id, params.id))
          .returning();
      },
      {
        id: user.userId,
        email: user.email,
        roles: user.roles,
        preferredName: user.username,
        legalFirstName: user.username
      },
      'course_offerings',
      currentOffering[0]
    );

    if (!auditResult.success) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json(auditResult.data[0], { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/offerings/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 