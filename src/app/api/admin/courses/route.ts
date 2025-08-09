import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courses } from '@/db/schema/academic';
import { eq, and } from 'drizzle-orm';
import { withCreateAuditLog } from '@/utils/withAuditLog';

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const allCourses = await db.select().from(courses);
    return NextResponse.json(allCourses, { status: 200 });
  } catch (err) {
    console.error('GET /api/admin/courses error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin') && !user.roles.includes('ta_scheduler') && !user.roles.includes('super_admin')) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const { subject, number, title, description } = await req.json();
    if (!subject || !number || !title) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Validate course number is not negative and is a valid number
    if (!number || number.trim() === '') {
      return NextResponse.json({ error: 'Course number is required' }, { status: 400 });
    }
    if (parseInt(number) < 0) {
      return NextResponse.json({ error: 'Course number cannot be negative' }, { status: 400 });
    }
    if (isNaN(parseInt(number))) {
      return NextResponse.json({ error: 'Course number must be a valid number' }, { status: 400 });
    }

    // Check for duplicate course code (subject + number)
    const existingCourses = await db.select().from(courses).where(
      and(eq(courses.subject, subject), eq(courses.number, number))
    );
    if (existingCourses.length > 0) {
      return NextResponse.json({ error: 'A course with this subject and number already exists.' }, { status: 409 });
    }

    const auditResult = await withCreateAuditLog(
      async () => {
        return await db
          .insert(courses)
          .values({
            subject,
            number,
            title,
            description,
          })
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
        courseCode: `${subject} ${number}`
      }
    );

    if (!auditResult.success) {
      return NextResponse.json({ error: 'Database error' }, { status: 500 });
    }

    return NextResponse.json(auditResult.data[0], { status: 201 });
  } catch (err) {
    console.error('POST /api/admin/courses error:', err);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
} 