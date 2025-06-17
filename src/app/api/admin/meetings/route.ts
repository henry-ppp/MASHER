import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new NextResponse('Unauthorized', { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return new NextResponse('Forbidden', { status: 403 });

    // Fetch all meetings
    const meetings = await db.select().from(courseMeetings);
    
    // Fetch all offerings
    const offerings = await db.select().from(courseOfferings);
    
    // Fetch all courses
    const coursesData = await db.select().from(courses);
    
    // Fetch all terms
    const termsData = await db.select().from(terms);

    // Map the data to include related offering, course, and term
    const meetingsWithRelations = meetings.map(meeting => {
      const offering = offerings.find(o => o.id === meeting.offeringId);
      if (!offering) return meeting;

      const course = coursesData.find(c => c.id === offering.courseId);
      const term = termsData.find(t => t.id === offering.termId);

      return {
        ...meeting,
        offering: {
          ...offering,
          course,
          term
        }
      };
    });

    return NextResponse.json(meetingsWithRelations);
  } catch (err) {
    console.error('Error in GET /meetings:', err);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const token = req.headers.get('authorization')?.replace('Bearer ', '');
    if (!token) return new NextResponse('Unauthorized', { status: 401 });
    const user = await verifyToken(token);
    if (!user.roles.includes('admin')) return new NextResponse('Forbidden', { status: 403 });

    const body = await req.json();
    const { offeringId, dayOfWeek, startTime, endTime } = body;

    if (!offeringId || !dayOfWeek || !startTime || !endTime) {
      return new NextResponse('Missing required fields', { status: 400 });
    }

    const [meeting] = await db
      .insert(courseMeetings)
      .values({
        offeringId,
        dayOfWeek,
        startTime,
        endTime,
      })
      .returning();

    return NextResponse.json(meeting);
  } catch (err) {
    console.error('Error in POST /meetings:', err);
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
      return new NextResponse('Course Meeting ID is required', { status: 400 });
    }
    const body = await request.json();
    const { offeringId, dayOfWeek, startTime, endTime } = body;
    if (!offeringId || !dayOfWeek || !startTime || !endTime) {
      return new NextResponse('Missing required fields', { status: 400 });
    }
    const updatedMeeting = await db.update(courseMeetings)
      .set({
        offeringId,
        dayOfWeek,
        startTime,
        endTime,
      })
      .where(eq(courseMeetings.id, id))
      .returning();
    if (!updatedMeeting.length) {
      return new NextResponse('Course meeting not found', { status: 404 });
    }
    // Convert times to strings
    const formattedMeeting = {
      ...updatedMeeting[0],
      startTime: updatedMeeting[0].startTime.toString(),
      endTime: updatedMeeting[0].endTime.toString(),
    };
    return NextResponse.json(formattedMeeting);
  } catch (error) {
    console.error('Error updating course meeting:', error);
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
      return new NextResponse('Course Meeting ID is required', { status: 400 });
    }
    const deletedMeeting = await db.delete(courseMeetings)
      .where(eq(courseMeetings.id, id))
      .returning();
    if (!deletedMeeting.length) {
      return new NextResponse('Course meeting not found', { status: 404 });
    }
    // Convert times to strings
    const formattedMeeting = {
      ...deletedMeeting[0],
      startTime: deletedMeeting[0].startTime.toString(),
      endTime: deletedMeeting[0].endTime.toString(),
    };
    return NextResponse.json(formattedMeeting);
  } catch (error) {
    console.error('Error deleting course meeting:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 