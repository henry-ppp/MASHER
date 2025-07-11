import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courses, courseOfferings, instructors } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';
// import { taAllocations } from '@/db/schema/taFlow'; // Uncomment if you have TA allocations

// Placeholder: replace with your real user auth logic
async function getCurrentUser(req: Request) {
  // Example: return { id: 'user-uuid', role: 'instructor' };
  // You should replace this with your real session/JWT logic
  return { id: 'user-uuid', role: 'instructor' };
}

export async function GET(req: Request) {
  try {
    const user = await getCurrentUser(req);
    if (!user) return NextResponse.json({ courses: [] });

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
    } else if (user.role === 'ta') {
      // Uncomment and adjust if you have TA allocations
      // userCourses = await db
      //   .select({
      //     id: courses.id,
      //     title: courses.title,
      //     subject: courses.subject,
      //     number: courses.number,
      //   })
      //   .from(courses)
      //   .innerJoin(courseOfferings, (co, c) => eq(co.courseId, c.id))
      //   .innerJoin(taAllocations, (ta, co) => eq(ta.offeringId, co.id))
      //   .where(eq(taAllocations.userId, user.id));
      userCourses = [];
    } else {
      userCourses = [];
    }

    return NextResponse.json({ courses: userCourses });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || 'Unknown error', courses: [] },
      { status: 500 }
    );
  }
} 