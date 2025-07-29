import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courses, courseOfferings } from '@/db/schema/academic';
import { eq, and, ne } from 'drizzle-orm';

export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('ta_scheduler') && !user.roles.includes('admin') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { subject, number, title, description } = await req.json();
    if (!subject || !number || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate course number is not negative
    if (parseInt(number) < 0) {
      return NextResponse.json({ error: 'Course number cannot be negative' }, { status: 400 });
    }

    // Check for duplicate course code (subject + number) excluding the current course
    const existingCourses = await db
      .select()
      .from(courses)
      .where(
        and(
          eq(courses.subject, subject),
          eq(courses.number, number),
          ne(courses.id, params.id)
        )
      );

    if (existingCourses.length > 0) {
      return NextResponse.json({ 
        error: 'A course with this subject and number already exists. Please use a different subject or number.' 
      }, { status: 409 });
    }

    const updated = await db
      .update(courses)
      .set({
        subject,
        number,
        title,
        description,
      })
      .where(eq(courses.id, params.id))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json(updated[0], { status: 200 });
  } catch (err) {
    console.error(`PUT /api/admin/courses/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    // First delete all associated course offerings
    await db
      .delete(courseOfferings)
      .where(eq(courseOfferings.courseId, params.id));

    // Then delete the course
    const deleted = await db
      .delete(courses)
      .where(eq(courses.id, params.id))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json(deleted[0], { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/courses/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 