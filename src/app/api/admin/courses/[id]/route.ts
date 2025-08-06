import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courses, courseOfferings } from '@/db/schema/academic';
import { eq, and, ne } from 'drizzle-orm';
import { withUpdateAuditLog, withDeleteAuditLog } from '@/utils/withAuditLog';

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

    // Get the current course state for audit logging
    const currentCourse = await db
      .select()
      .from(courses)
      .where(eq(courses.id, params.id));

    const auditResult = await withUpdateAuditLog(
      async () => {
        return await db
          .update(courses)
          .set({
            subject,
            number,
            title,
            description,
          })
          .where(eq(courses.id, params.id))
          .returning();
      },
      {
        id: user.userId,
        email: user.email,
        roles: user.roles,
        preferredName: user.username,
        legalFirstName: user.username
      },
      'courses',
      {
        subject,
        number,
        title,
        description: description || null,
        courseCode: `${subject} ${number}`,
        courseId: params.id
      },
      currentCourse[0] || null
    );

    if (!auditResult.success) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    if (auditResult.data.length === 0) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    return NextResponse.json(auditResult.data[0], { status: 200 });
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

    // Get the current course state for audit logging
    const currentCourse = await db
      .select()
      .from(courses)
      .where(eq(courses.id, params.id));

    if (currentCourse.length === 0) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const auditResult = await withDeleteAuditLog(
      async () => {
        // First delete all associated course offerings
        await db
          .delete(courseOfferings)
          .where(eq(courseOfferings.courseId, params.id));

        // Then delete the course
        return await db
          .delete(courses)
          .where(eq(courses.id, params.id))
          .returning();
      },
      {
        id: user.userId,
        email: user.email,
        roles: user.roles,
        preferredName: user.username,
        legalFirstName: user.username
      },
      'courses',
      currentCourse[0]
    );

    if (!auditResult.success) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json(auditResult.data[0], { status: 200 });
  } catch (err) {
    console.error(`DELETE /api/admin/courses/${params.id} error:`, err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 