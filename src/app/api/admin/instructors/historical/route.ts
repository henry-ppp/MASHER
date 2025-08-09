import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, users, courseOfferings, courses, terms } from '@/db/schema';
import { eq, and, desc, lt } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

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

    const currentDate = new Date();

    // Get all offerings from ended terms
    const allOfferings = await db
      .select({
        id: courseOfferings.id,
        courseId: courseOfferings.courseId,
        termId: courseOfferings.termId,
        section: courseOfferings.section,
        seats: courseOfferings.seats,
        status: courseOfferings.status,
        startDate: courseOfferings.startDate,
        endDate: courseOfferings.endDate,
        isDeleted: courseOfferings.isDeleted,
        deletedAt: courseOfferings.deletedAt,
        createdAt: courseOfferings.createdAt,
        updatedAt: courseOfferings.updatedAt,
        courseSubject: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        termCode: terms.code,
        termName: terms.name,
        termStartDate: terms.startDate,
        termEndDate: terms.endDate,
      })
      .from(courseOfferings)
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .where(and(
        eq(courseOfferings.isDeleted, false),
        lt(terms.endDate, currentDate) // Only terms that have ended
      ))
      .orderBy(desc(terms.endDate));

    // Get instructor assignments for ended terms only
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
      .where(lt(terms.endDate, currentDate)) // Only terms that have ended
      .orderBy(desc(terms.endDate)); // Most recently ended first

    // Transform offerings to match the expected structure
    const transformedOfferings = allOfferings.map(offering => ({
      id: offering.id,
      courseId: offering.courseId,
      termId: offering.termId,
      section: offering.section,
      seats: offering.seats,
      status: offering.status,
      startDate: offering.startDate,
      endDate: offering.endDate,
      isDeleted: offering.isDeleted,
      deletedAt: offering.deletedAt,
      createdAt: offering.createdAt,
      updatedAt: offering.updatedAt,
      course: {
        id: offering.courseId,
        subject: offering.courseSubject,
        number: offering.courseNumber,
        title: offering.courseTitle,
      },
      term: {
        id: offering.termId,
        code: offering.termCode,
        name: offering.termName,
        startDate: offering.termStartDate,
        endDate: offering.termEndDate,
      },
    }));

    return NextResponse.json({
      offerings: transformedOfferings,
      assignments: instructorAssignments
    });
  } catch (error) {
    console.error('Error fetching historical instructor assignments:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 