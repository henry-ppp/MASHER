import { NextResponse } from 'next/server';
import { db } from '@/db';
import { instructors, users, courseOfferings, courses, terms, roles } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data for linking
    const existingUsers = await db.select().from(users);
    const existingRoles = await db.select().from(roles);
    const existingCourses = await db.select().from(courses);
    const existingTerms = await db.select().from(terms);
    const existingOfferings = await db.select().from(courseOfferings);

    if (existingUsers.length === 0) {
      return NextResponse.json(
        { error: 'No users found. Please seed users first.' },
        { status: 400 }
      );
    }

    if (existingOfferings.length === 0) {
      return NextResponse.json(
        { error: 'No course offerings found. Please seed offerings first.' },
        { status: 400 }
      );
    }

    // Get users by role
    const facultyUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && role.role === 'instructor')
    );
    const taUsers = existingUsers.filter(user => 
      existingRoles.some(role => role.userId === user.id && (role.role === 'student' || role.role === 'grad_student'))
    );

    if (facultyUsers.length === 0) {
      return NextResponse.json(
        { error: 'No faculty users found. Please seed users first.' },
        { status: 400 }
      );
    }

    if (taUsers.length === 0) {
      return NextResponse.json(
        { error: 'No TA users found. Please seed users first.' },
        { status: 400 }
      );
    }

    // Find Sarah Smith (faculty1@ubc.ca)
    const sarahSmith = facultyUsers.find(user => user.ubcEmail === 'faculty1@ubc.ca');
    if (!sarahSmith) {
      return NextResponse.json(
        { error: 'Sarah Smith not found. Please ensure users are seeded first.' },
        { status: 400 }
      );
    }

    // Clear existing instructor assignments
    await db.delete(instructors);

    // Create instructor assignments
    const instructorAssignments = [];
    
    // Assign Sarah Smith to the first few course offerings
    for (let i = 0; i < Math.min(3, existingOfferings.length); i++) {
      const offering = existingOfferings[i];
      const course = existingCourses.find(c => c.id === offering.courseId);
      
      instructorAssignments.push({
        userId: sarahSmith.id,
        courseOfferingId: offering.id,
        name: `${sarahSmith.legalFirst} ${sarahSmith.legalLast}`
      });
    }

    // Insert instructor assignments
    const insertedInstructors = await db.insert(instructors).values(instructorAssignments).returning();

    // Create sample TA assignments for demonstration
    // Note: In the real system, TAs are assigned through the taRequests -> taApplications -> taAllocations workflow
    const sampleTAAssignments = [];
    const sarahOfferings = insertedInstructors.map(inst => inst.courseOfferingId);
    
    // Show which TAs would be assigned to Sarah's courses
    for (const offeringId of sarahOfferings) {
      const offering = existingOfferings.find(o => o.id === offeringId);
      const course = existingCourses.find(c => c.id === offering?.courseId);
      
      // Assign 2-3 TAs per course (for demonstration purposes)
      const tasForThisCourse = taUsers.slice(0, 3);
      
      for (const ta of tasForThisCourse) {
        sampleTAAssignments.push({
          offeringId: offeringId,
          courseTitle: course?.title,
          courseSubject: course?.subject,
          courseNumber: course?.number,
          offeringSection: offering?.section,
          taName: `${ta.legalFirst} ${ta.legalLast}`,
          taEmail: ta.ubcEmail,
          assignedHours: Math.floor(Math.random() * 10) + 5, // 5-15 hours
          status: 'accepted'
        });
      }
    }

    const result = {
      message: `Successfully assigned ${insertedInstructors.length} instructor assignments`,
      instructorAssignments: insertedInstructors,
      sarahSmithCourses: sarahOfferings.map(offeringId => {
        const offering = existingOfferings.find(o => o.id === offeringId);
        const course = existingCourses.find(c => c.id === offering?.courseId);
        return {
          courseId: course?.id,
          courseTitle: course?.title,
          courseSubject: course?.subject,
          courseNumber: course?.number,
          offeringId: offeringId,
          section: offering?.section,
          termCode: existingTerms.find(t => t.id === offering?.termId)?.code
        };
      }),
      sampleTAAssignments: sampleTAAssignments,
      note: "TA assignments shown are for demonstration. In the real system, TAs are assigned through the taRequests -> taApplications -> taAllocations workflow."
    };

    return NextResponse.json(result);
  } catch (error) {
    console.error('Error seeding assignments:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed assignments' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all instructor assignments with details
    const instructorAssignments = await db
      .select({
        instructorId: instructors.id,
        userId: instructors.userId,
        courseOfferingId: instructors.courseOfferingId,
        instructorName: instructors.name,
        userEmail: users.ubcEmail,
        username: users.username,
        courseSubject: courses.subject,
        courseNumber: courses.number,
        courseTitle: courses.title,
        offeringSection: courseOfferings.section,
        termCode: terms.code
      })
      .from(instructors)
      .innerJoin(users, eq(instructors.userId, users.id))
      .innerJoin(courseOfferings, eq(instructors.courseOfferingId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id));

    return NextResponse.json({
      instructorAssignments,
      count: instructorAssignments.length
    });
  } catch (error) {
    console.error('Error fetching assignments:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch assignments' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete all instructor assignments
    await db.delete(instructors);

    return NextResponse.json({
      message: 'All instructor assignments deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting assignments:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete assignments' },
      { status: 500 }
    );
  }
} 