import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// DELETE /api/admin/instructors/[id] - Remove an instructor assignment
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const { id } = params;

    if (!id) {
      return NextResponse.json({ error: 'Instructor assignment ID is required' }, { status: 400 });
    }

    // Check if the instructor assignment exists
    const existingAssignment = await db
      .select()
      .from(instructors)
      .where(eq(instructors.id, id))
      .limit(1);

    if (existingAssignment.length === 0) {
      return NextResponse.json({ error: 'Instructor assignment not found' }, { status: 404 });
    }

    // Delete the instructor assignment
    await db
      .delete(instructors)
      .where(eq(instructors.id, id));

    return NextResponse.json({ message: 'Instructor assignment removed successfully' });
  } catch (error) {
    console.error('Error removing instructor assignment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 