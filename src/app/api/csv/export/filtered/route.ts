import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { CourseData } from '@/types/ta-scheduler';

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    
    const token = authHeader.substring(7);
    const payload = await verifyToken(token);
    
    if (!payload?.roles?.includes('admin') && !payload?.roles?.includes('ta_scheduler') && !payload?.roles?.includes('super_admin')) {
      return NextResponse.json({ error: 'Insufficient permissions' }, { status: 403 });
    }

    const body = await request.json();
    const { courses } = body;

    if (!courses || !Array.isArray(courses)) {
      return NextResponse.json({ error: 'Invalid course data provided' }, { status: 400 });
    }

    // Prepare CSV header
    const header = [
      'Course',
      'Term',
      'TAs Requested',
      'TAs Assigned',
      'TAs with Heavy Load',
      'Average Sections per TA',
      'Course Status',
      'Instructor Assigned',
      'Has TA Request',
      'Total Hours Requested',
      'Total Hours Assigned'
    ];

    // Convert course data to CSV rows
    const rows = courses.map((course: CourseData) => [
      course.course,
      course.term,
      course.tasRequested?.toString() || '0',
      course.tasAssigned?.toString() || '0',
      course.tasWithHeavyLoad?.toString() || '0',
      course.avgSectionsPerTA?.toFixed(1) || '0.0',
      course.courseStatus,
      course.instructorAssigned ? 'Yes' : 'No',
      course.hasTARequest ? 'Yes' : 'No',
      course.totalHoursRequested?.toString() || '0',
      course.totalHoursAssigned?.toString() || '0'
    ]);

    // Combine header and rows
    const csvContent = [header, ...rows]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    // Create response with CSV content
    const response = new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="filtered_courses.csv"',
      },
    });

    return response;

  } catch (error) {
    console.error('Error exporting filtered courses CSV:', error);
    return NextResponse.json({ 
      error: 'Failed to export filtered courses CSV',
      details: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
}
