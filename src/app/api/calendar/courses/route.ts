import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, courseOfferings, instructors } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { eq, and } from 'drizzle-orm';
// import { taAllocations } from '@/db/schema/taFlow'; // Uncomment if you have TA allocations

// Get current user - for now, return Sarah Smith's ID for testing
async function getCurrentUser(req: Request) {
  try {
    // For development/testing, return Sarah Smith's user ID
    const sarahSmith = await db
      .select({
        id: users.id,
        ubcEmail: users.ubcEmail,
        legalFirst: users.legalFirst,
        legalLast: users.legalLast,
        role: roles.role
      })
      .from(users)
      .innerJoin(roles, eq(users.id, roles.userId))
      .where(and(
        eq(users.ubcEmail, 'faculty1@ubc.ca'),
        eq(roles.role, 'instructor')
      ))
      .limit(1);

    if (sarahSmith.length > 0) {
      return sarahSmith[0];
    }

    // Fallback: return any instructor user
    const anyInstructor = await db
      .select({
        id: users.id,
        ubcEmail: users.ubcEmail,
        legalFirst: users.legalFirst,
        legalLast: users.legalLast,
        role: roles.role
      })
      .from(users)
      .innerJoin(roles, eq(users.id, roles.userId))
      .where(eq(roles.role, 'instructor'))
      .limit(1);

    if (anyInstructor.length > 0) {
      return anyInstructor[0];
    }

    // If no instructors found, return null
    return null;
  } catch (error) {
    console.error('Error getting current user:', error);
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser(req);
    
    if (!user) {
      console.log('No user found, returning all courses as fallback');
      // Fallback: return all courses if no user is found
      const allCourses = await db
        .select({
          id: courses.id,
          title: courses.title,
          subject: courses.subject,
          number: courses.number,
        })
        .from(courses);
      
      return NextResponse.json({ courses: allCourses });
    }

    console.log('User found:', user.ubcEmail, 'Role:', user.role);

    let userCourses = [];

    if (user.role === 'instructor') {
      // Courses where user is instructor
      userCourses = await db
        .select({
          id: courses.id,
          title: courses.title,
          subject: courses.subject,
          number: courses.number,
        })
        .from(courses)
        .innerJoin(courseOfferings, eq(courseOfferings.courseId, courses.id))
        .innerJoin(instructors, eq(instructors.courseOfferingId, courseOfferings.id))
        .where(eq(instructors.userId, user.id));

      console.log(`Found ${userCourses.length} courses for instructor ${user.ubcEmail}`);
    } else if (user.role === 'student' || user.role === 'grad_student') {
      // For TAs, return all courses for now (can be refined later)
      userCourses = await db
        .select({
          id: courses.id,
          title: courses.title,
          subject: courses.subject,
          number: courses.number,
        })
        .from(courses);
      
      console.log(`Found ${userCourses.length} courses for TA ${user.ubcEmail}`);
    } else {
      // For other roles, return all courses
      userCourses = await db
        .select({
          id: courses.id,
          title: courses.title,
          subject: courses.subject,
          number: courses.number,
        })
        .from(courses);
      
      console.log(`Found ${userCourses.length} courses for user ${user.ubcEmail} with role ${user.role}`);
    }

    return NextResponse.json({ courses: userCourses });
  } catch (err: any) {
    console.error('Error in courses API:', err);
    return NextResponse.json(
      { error: err.message || 'Unknown error', courses: [] },
      { status: 500 }
    );
  }
} 