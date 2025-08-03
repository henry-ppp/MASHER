import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications, taAllocations, taRequests, courseOfferings, courses } from '@/db/schema';
import { eq, and, or, sql } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    const url = new URL(req.url);
    const offeringId = url.searchParams.get('offeringId');
    const courseId = url.searchParams.get('courseId');
    
    console.log('GET /api/calendar/tas - courseId:', courseId);
    
    if (offeringId) {
      // Get TAs assigned to the specific offering
      const offeringTAs = await db
        .select({
          id: users.id,
          firstName: users.legalFirst,
          lastName: users.legalLast,
          name: users.legalFirst, // Will be updated to full name
          email: users.ubcEmail,
          role: roles.role,
          assignedHours: taAllocations.assignedHours,
          dutyName: taAllocations.dutyName, // <-- Add this line
          status: taAllocations.status,
          section: sql`${courses.subject} || ' ' || ${courses.number} || ' - ' || ${courseOfferings.section}`.as('section')
        })
        .from(users)
        .innerJoin(roles, eq(users.id, roles.userId))
        .innerJoin(taApplications, eq(users.id, taApplications.applicantId))
        .innerJoin(taAllocations, eq(taApplications.id, taAllocations.applicationId))
        .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
        .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
        .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
        .where(and(
          or(eq(roles.role, 'student'), eq(roles.role, 'grad_student')),
          eq(courseOfferings.id, offeringId)
        ));

      const offeringTAsWithFullNames = offeringTAs.map(ta => ({
        ...ta,
        name: `${ta.firstName} ${ta.lastName}`.trim()
      }));

      return NextResponse.json(offeringTAsWithFullNames);
    }

    if (!courseId) {
      // If no courseId provided, return all TAs
      const allTAs = await db
        .select({
          id: users.id,
          firstName: users.legalFirst,
          lastName: users.legalLast,
          name: users.legalFirst, // Will be updated to full name
          email: users.ubcEmail,
          role: roles.role
        })
        .from(users)
        .innerJoin(roles, eq(users.id, roles.userId))
        .where(or(eq(roles.role, 'student'), eq(roles.role, 'grad_student')));
      
      // Combine first and last names
      const tasWithFullNames = allTAs.map(ta => ({
        ...ta,
        name: `${ta.firstName} ${ta.lastName}`.trim()
      }));
      
      console.log(`Found ${tasWithFullNames.length} total TAs`);
      return NextResponse.json(tasWithFullNames);
    }

    // Get TAs assigned to the specific course through the TA workflow
    const courseTAs = await db
      .select({
        id: users.id,
        firstName: users.legalFirst,
        lastName: users.legalLast,
        name: users.legalFirst, // Will be updated to full name
        email: users.ubcEmail,
        role: roles.role,
        assignedHours: taAllocations.assignedHours,
        dutyName: taAllocations.dutyName, // <-- Add this line
        status: taAllocations.status,
        section: sql`${courses.subject} || ' ' || ${courses.number} || ' - ' || ${courseOfferings.section}`.as('section')
      })
      .from(users)
      .innerJoin(roles, eq(users.id, roles.userId))
      .innerJoin(taApplications, eq(users.id, taApplications.applicantId))
      .innerJoin(taAllocations, eq(taApplications.id, taAllocations.applicationId))
      .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
      .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .where(and(
        or(eq(roles.role, 'student'), eq(roles.role, 'grad_student')),
        eq(courseOfferings.courseId, courseId)
        // eq(taAllocations.status, 'accepted')
      ));

    // Combine first and last names
    const courseTAsWithFullNames = courseTAs.map(ta => ({
      ...ta,
      name: `${ta.firstName} ${ta.lastName}`.trim()
    }));

    console.log(`Found ${courseTAsWithFullNames.length} TAs for course ${courseId}`);

    // Only return TAs actually assigned to this course (even if empty)
    return NextResponse.json(courseTAsWithFullNames);
  } catch (error) {
    console.error('Error fetching TAs:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TAs' },
      { status: 500 }
    );
  }
}

// For now, keep the other endpoints as they might be used elsewhere

export async function PUT(req: NextRequest) {
  try {
    const data = await req.json();
    
    const updatedTA = await db
      .update(users)
      .set({
        legalFirst: data.name,
        ubcEmail: data.email
      })
      .where(eq(users.id, data.id))
      .returning();

    if (updatedTA.length === 0) {
      return NextResponse.json({ error: 'TA not found' }, { status: 404 });
    }

    return NextResponse.json(updatedTA[0]);
  } catch (error) {
    console.error('Error updating TA:', error);
    return NextResponse.json(
      { error: 'Failed to update TA' },
      { status: 500 }
    );
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { id } = await req.json();
    
    // Remove TA role first
    await db.delete(roles).where(and(
      eq(roles.userId, id),
      or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))
    ));
    
    // Then delete the user (or mark as deleted)
    await db
      .update(users)
      .set({ isDeleted: true })
      .where(eq(users.id, id));

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting TA:', error);
    return NextResponse.json(
      { error: 'Failed to delete TA' },
      { status: 500 }
    );
  }
} 