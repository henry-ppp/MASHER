import { NextResponse } from 'next/server';
import { db } from '@/db/index';
import { courses } from '@/db/schema/academic';
import { courseOfferings } from '@/db/schema/academic';
import { testCourses } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Clear existing data in correct order (due to foreign key constraints)
    // Delete dependent records first
    await db.delete(courseOfferings);
    // Then delete courses
    await db.delete(courses);

    // Transform test data to match schema
    const courseData = testCourses.map(course => ({
      subject: course.courseCode.split(' ')[0], // Extract subject (e.g., 'CPSC' from 'CPSC 110')
      number: course.courseCode.split(' ')[1], // Extract number (e.g., '110' from 'CPSC 110')
      title: course.courseName,
      description: course.description
    }));

    // Insert courses
    const insertedCourses = await db.insert(courses).values(courseData).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedCourses.length} courses`,
      count: insertedCourses.length
    });
  } catch (error) {
    console.error('Error seeding courses:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed courses' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all courses
    const allCourses = await db.select().from(courses);

    return NextResponse.json({
      courses: allCourses,
      count: allCourses.length
    });
  } catch (error) {
    console.error('Error fetching courses:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete in correct order to avoid foreign key constraints
    await db.delete(courseOfferings);
    await db.delete(courses);

    return NextResponse.json({
      message: 'All courses deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting courses:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete courses' },
      { status: 500 }
    );
  }
}