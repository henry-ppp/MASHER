import { NextResponse } from 'next/server';
import { db } from '@/db';
import { courseOfferings, courses, terms } from '@/db/schema/academic';
import { testOfferings } from '@/lib/seed-data';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing courses and terms to link offerings
    const existingCourses = await db.select().from(courses);
    const existingTerms = await db.select().from(terms);

    if (existingCourses.length === 0) {
      return NextResponse.json(
        { error: 'No courses found. Please seed courses first.' },
        { status: 400 }
      );
    }

    if (existingTerms.length === 0) {
      return NextResponse.json(
        { error: 'No terms found. Please seed terms first.' },
        { status: 400 }
      );
    }

    // Clear existing offerings
    await db.delete(courseOfferings);

    // Transform test data to match schema and link to existing courses/terms
    const offeringData = testOfferings.map((offering, index) => ({
      courseId: existingCourses[index % existingCourses.length].id,
      termId: existingTerms[index % existingTerms.length].id,
      section: offering.section,
      seats: offering.capacity,
      status: 'open' as const,
      startDate: '2024-09-03',
      endDate: '2024-12-20'
    }));

    // Insert offerings
    const insertedOfferings = await db.insert(courseOfferings).values(offeringData).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedOfferings.length} course offerings`,
      count: insertedOfferings.length
    });
  } catch (error) {
    console.error('Error seeding course offerings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed course offerings' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();

    // Get all offerings with course and term details
    const allOfferings = await db.select().from(courseOfferings);

    return NextResponse.json({
      offerings: allOfferings,
      count: allOfferings.length
    });
  } catch (error) {
    console.error('Error fetching offerings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to fetch offerings' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();

    // Delete all offerings
    await db.delete(courseOfferings);

    return NextResponse.json({
      message: 'All course offerings deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting offerings:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete offerings' },
      { status: 500 }
    );
  }
}