import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { finalExamSchedules, courseOfferings, courses, terms, instructors, users } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const token = authHeader.substring(7);
    const payload = verifyToken(token);

    if (!payload || (!payload.roles.includes('ta_scheduler') && !payload.roles.includes('super_admin'))) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler or Super Admin role required.' }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    const termId = searchParams.get('termId');

    if (!termId) {
      return NextResponse.json({ error: 'termId parameter is required' }, { status: 400 });
    }

    // Get final exam schedules for the specified term
    const schedules = await db
      .select()
      .from(finalExamSchedules)
      .where(eq(finalExamSchedules.termId, termId));

    // Get all course offerings
    const allOfferings = await db.select().from(courseOfferings);

    // Get all courses
    const allCourses = await db.select().from(courses);

    // Get all terms
    const allTerms = await db.select().from(terms);

    // Get all instructors
    const allInstructors = await db.select().from(instructors);

    // Get all users
    const allUsers = await db.select().from(users);

    // Add date field and instructor information
    const schedulesWithDate = schedules.map(schedule => {
      const offering = allOfferings.find(o => o.id === schedule.offeringId);
      const course = offering ? allCourses.find(c => c.id === offering.courseId) : null;
      const term = allTerms.find(t => t.id === schedule.termId);
      
      // Find instructor for this offering
      const offeringInstructors = allInstructors.filter(instructor => 
        instructor.courseOfferingId === schedule.offeringId
      );
      
      // Get instructor details
      const instructorDetails = offeringInstructors.map(instructor => {
        const user = allUsers.find(u => u.id === instructor.userId);
        return {
          id: instructor.id,
          name: instructor.name,
          email: user?.ubcEmail || 'No email available',
          firstName: user?.legalFirst || '',
          lastName: user?.legalLast || ''
        };
      });

      // Get primary instructor name (first instructor or fallback)
      const primaryInstructor = instructorDetails.length > 0 
        ? instructorDetails[0].name 
        : 'No instructor assigned';
      
      return {
        ...schedule,
        date: schedule.start.toISOString().split('T')[0], // Extract date part from ISO string
        courseName: course?.title || 'Unknown Course',
        courseCode: course ? `${course.subject} ${course.number}` : 'Unknown',
        instructorName: primaryInstructor,
        instructors: instructorDetails, // Full instructor details
      };
    });

    return NextResponse.json({
      success: true,
      schedules: schedulesWithDate
    });

  } catch (error) {
    console.error('Error fetching final exam schedules:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
} 