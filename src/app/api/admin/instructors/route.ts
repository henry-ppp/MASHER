import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, users, courseOfferings, courses, terms, roles } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

// GET /api/admin/instructors - Get all instructor assignments
export async function GET(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const instructorAssignments = await db
      .select({
        instructorId: instructors.id,
        userId: instructors.userId,
        courseOfferingId: instructors.courseOfferingId,
        instructorName: instructors.name,
        userEmail: users.ubcEmail,
        username: users.username,
        userFirstName: users.legalFirst,
        userLastName: users.legalLast,
        userPreferredName: users.preferredName,
        offeringSection: courseOfferings.section,
        offeringSeats: courseOfferings.seats,
        offeringStatus: courseOfferings.status,
        courseId: courses.id,
        courseSubject: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        termId: terms.id,
        termCode: terms.code,
        termName: terms.name,
      })
      .from(instructors)
      .innerJoin(users, eq(instructors.userId, users.id))
      .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .orderBy(desc(instructors.id));

    return NextResponse.json(instructorAssignments);
  } catch (error) {
    console.error('Error fetching instructor assignments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST /api/admin/instructors - Assign an instructor to a course offering
export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) {
      return NextResponse.json({ error: 'No token provided' }, { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload || (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin'))) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, courseOfferingId } = body;

    if (!userId || !courseOfferingId) {
      return NextResponse.json(
        { error: 'User ID and Course Offering ID are required' },
        { status: 400 }
      );
    }

    // Verify the user exists and has instructor role
    const user = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (user.length === 0) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userRoles = await db
      .select()
      .from(roles)
      .where(eq(roles.userId, userId));

    const hasInstructorRole = userRoles.some(role => role.role === 'instructor');
    if (!hasInstructorRole) {
      return NextResponse.json(
        { error: 'User must have instructor role' },
        { status: 400 }
      );
    }

    // Verify the course offering exists
    const offering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, courseOfferingId))
      .limit(1);

    if (offering.length === 0) {
      return NextResponse.json({ error: 'Course offering not found' }, { status: 404 });
    }

    // Check if instructor is already assigned to this offering
    const existingAssignment = await db
      .select()
      .from(instructors)
      .where(
        and(
          eq(instructors.userId, userId),
          eq(instructors.courseOfferingId, courseOfferingId)
        )
      )
      .limit(1);

    if (existingAssignment.length > 0) {
      return NextResponse.json(
        { error: 'Instructor is already assigned to this course offering' },
        { status: 400 }
      );
    }

    // Create the instructor assignment
    const instructorName = `${user[0].legalFirst} ${user[0].legalLast}`;
    const newInstructor = await db
      .insert(instructors)
      .values({
        userId,
        courseOfferingId,
        name: instructorName,
      })
      .returning();

    return NextResponse.json(newInstructor[0], { status: 201 });
  } catch (error) {
    console.error('Error creating instructor assignment:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 