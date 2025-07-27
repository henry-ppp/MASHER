import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { courses } from '@/db/schema/academic';

export async function GET(request: NextRequest) {
  try {
    // Get all courses from the database
    const allCourses = await db.select().from(courses);
    
    // Format courses for the frontend
    const formattedCourses = allCourses.map(course => ({
      id: course.id,
      code: `${course.subject} ${course.number}`,
      title: course.title,
      description: course.description,
      displayName: `${course.subject} ${course.number} - ${course.title}`
    }));

    // Sort by subject and number
    formattedCourses.sort((a, b) => {
      if (a.code < b.code) return -1;
      if (a.code > b.code) return 1;
      return 0;
    });

    return NextResponse.json(formattedCourses);
  } catch (error) {
    console.error('Error fetching available courses:', error);
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
} 