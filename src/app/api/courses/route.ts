import { NextResponse } from 'next/server';

export async function GET() {
  try {
    // Replace this with your actual database query
    const courses = ['COSC101', 'COSC121', 'COSC222', 'COSC211', 
      'COSC221', 'COSC304', 'COSC310', 'COSC341', 'COSC499'];
    
    return NextResponse.json(courses);
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch courses' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const { courses } = await request.json();
    
    // Add your filter logic here
    // For example, query the database with the selected courses
    
    return NextResponse.json({ success: true, filteredCourses: courses });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to apply filters' },
      { status: 500 }
    );
  }
}