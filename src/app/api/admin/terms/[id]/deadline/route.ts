import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { applicationDeadline } = await req.json();
    if (!applicationDeadline) {
      return NextResponse.json({ error: 'Application deadline is required' }, { status: 400 });
    }

    // Get the term to validate against
    const term = await db.query.terms.findFirst({
      where: eq(terms.id, params.id)
    });

    if (!term) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }

    // Validate deadline
    const deadlineDate = new Date(applicationDeadline);
    const now = new Date();
    const termStartDate = new Date(term.startDate);

    // Validation checks
    if (deadlineDate <= now) {
      return NextResponse.json({ error: 'Application deadline must be in the future' }, { status: 400 });
    }

    if (deadlineDate >= termStartDate) {
      return NextResponse.json({ error: 'Application deadline cannot be on or after the term start date' }, { status: 400 });
    }

    const updated = await db
      .update(terms)
      .set({
        applicationDeadline: deadlineDate,
      })
      .where(eq(terms.id, params.id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      term: {
        ...updated[0],
        applicationDeadline: updated[0].applicationDeadline?.toISOString()
      }
    });
  } catch (err) {
    console.error(`PUT /api/admin/terms/${params.id}/deadline error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const updated = await db
      .update(terms)
      .set({
        applicationDeadline: null,
      })
      .where(eq(terms.id, params.id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Term not found' }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      term: {
        ...updated[0],
        applicationDeadline: null
      }
    });
  } catch (err) {
    console.error(`DELETE /api/admin/terms/${params.id}/deadline error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 