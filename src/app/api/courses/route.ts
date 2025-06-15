import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { courses } from '@/drizzle/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

// Validation schema
const filterSchema = z.object({
  courses: z.array(z.string()),
  term: z.string().optional(),
  department: z.string().optional()
});

export async function GET() {
  try {
    // Get courses from database using Drizzle
    const coursesData = await db.select().from(courses);

    return NextResponse.json({
      courses: coursesData,
      message: 'Courses fetched successfully'
    });
  } catch (error) {
    console.error('Failed to fetch courses:', error);
    return NextResponse.json(
      { 
        error: 'Failed to fetch courses',
        details: process.env.NODE_ENV === 'development' ? error : undefined 
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    // Validate request body
    const { courses: selectedCourses, term, department } = filterSchema.parse(body);
    
    // Query database with filters
    const filteredCourses = await db
      .select()
      .from(courses)
      .where(
        eq(courses.code, selectedCourses[0])
        // Add more complex filtering logic here
      );

    return NextResponse.json({
      courses: filteredCourses,
      message: 'Filters applied successfully'
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid request data', details: error.errors },
        { status: 400 }
      );
    }

    console.error('Failed to apply filters:', error);
    return NextResponse.json(
      { error: 'Failed to apply filters' },
      { status: 500 }
    );
  }
}