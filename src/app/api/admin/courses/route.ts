import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courses as coursesTable, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    try {
      const courses = await db.select().from(coursesTable);
      const offerings = await db.select().from(courseOfferings);
      const meetings = await db.select().from(courseMeetings);

      // Map the data to include related offerings and meetings
      const coursesWithRelations = courses.map(course => ({
        ...course,
        offerings: offerings.filter(offering => offering.courseId === course.id).map(offering => ({
          ...offering,
          meetings: meetings.filter(meeting => meeting.offeringId === offering.id)
        }))
      }));

      return NextResponse.json(coursesWithRelations);
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return new NextResponse('Database connection error', { status: 500 });
    }
  } catch (error) {
    console.error('Error fetching courses:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const body = await request.json();
    // Validate required fields
    if (!body.subject || !body.number || !body.title) {
      return new NextResponse('Missing required fields', { status: 400 });
    }
    try {
      const newCourse = await db.insert(coursesTable).values({
        subject: body.subject,
        number: body.number,
        title: body.title,
        description: body.description,
      }).returning();
      console.log('Course saved successfully:', newCourse);
      return NextResponse.json(newCourse, { status: 201 });
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return new NextResponse('Database connection error', { status: 500 });
    }
  } catch (error) {
    console.error('Error adding course:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return new NextResponse('Course ID is required', { status: 400 });
    }

    const body = await request.json();
    const { subject, number, title, description } = body;

    if (!subject || !number || !title) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const updatedCourse = await db.update(coursesTable)
      .set({
        subject,
        number,
        title,
        description,
      })
      .where(eq(coursesTable.id, id))
      .returning();

    if (!updatedCourse.length) {
      return new NextResponse('Course not found', { status: 404 });
    }

    return NextResponse.json(updatedCourse[0]);
  } catch (error) {
    console.error('Error updating course:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) {
      return new NextResponse('Missing course ID', { status: 400 });
    }
    try {
      const deletedCourse = await db.delete(coursesTable).where(eq(coursesTable.id, id)).returning();
      console.log('Course deleted successfully:', deletedCourse);
      return NextResponse.json(deletedCourse, { status: 200 });
    } catch (dbError) {
      console.error('Database connection error:', dbError);
      return new NextResponse('Database connection error', { status: 500 });
    }
  } catch (error) {
    console.error('Error deleting course:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 