import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { courseOfferings, courses, terms, courseMeetings } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET() {
  try {
    // Get all offerings that aren't deleted
    const offerings = await db.select().from(courseOfferings).where(eq(courseOfferings.isDeleted, false));
    
    // Get all courses and terms
    const coursesData = await db.select().from(courses);
    const termsData = await db.select().from(terms);

    // Map the data to include related course and term
    const offeringsWithRelations = offerings.map(offering => {
      const course = coursesData.find(c => c.id === offering.courseId);
      const term = termsData.find(t => t.id === offering.termId);

      if (!course || !term) {
        console.error('Missing related data:', { offering, course, term });
        return null;
      }

      return {
        ...offering,
        course,
        term
      };
    }).filter(Boolean); // Remove any null entries

    return NextResponse.json(offeringsWithRelations);
  } catch (error) {
    console.error('Error fetching offerings:', error);
    return NextResponse.json({ error: 'Failed to fetch offerings' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const token = getTokenFromHeader(request);
    if (!token) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const payload = verifyToken(token);
    if (!payload.roles?.includes('admin') && !payload.roles?.includes('ta_scheduler') && !payload.roles?.includes('super_admin')) {
      return new NextResponse('Unauthorized', { status: 401 });
    }
    const body = await request.json();
    console.log('Received POST /offerings with body:', body);
    // Validate required fields
    if (!body.courseId || !body.termId || !body.section || body.seats === undefined || body.seats === null || !body.startDate || !body.endDate) {
      console.error('Missing required fields:', { 
        courseId: body.courseId, 
        termId: body.termId, 
        section: body.section, 
        seats: body.seats, 
        startDate: body.startDate, 
        endDate: body.endDate 
      });
      return new NextResponse('Missing required fields: courseId, termId, section, seats, startDate, and endDate are required', { status: 400 });
    }

    // Validate seats is not negative
    if (body.seats < 0) {
      return new NextResponse('Seats cannot be negative', { status: 400 });
    }

    // Validate start date is not after end date
    if (body.startDate && body.endDate) {
      const startDate = new Date(body.startDate);
      const endDate = new Date(body.endDate);
      if (startDate > endDate) {
        return new NextResponse('Start date cannot be after end date', { status: 400 });
      }
    }

    try {
      const newOffering = await db.insert(courseOfferings).values({
        courseId: body.courseId,
        termId: body.termId,
        section: body.section,
        seats: body.seats || 0,
        status: body.status || 'draft',
        startDate: body.startDate || null,
        endDate: body.endDate || null,
        syllabusUrl: body.syllabusUrl || null,
        isDeleted: false,
        createdAt: new Date(),
        updatedAt: new Date()
      }).returning();
      console.log('Offering saved successfully:', newOffering);
      return NextResponse.json(newOffering, { status: 201 });
    } catch (dbError: any) {
      console.error('Database error:', dbError);
      if (dbError.code === '23505' && dbError.constraint === 'uq_offering_course_term_sec') {
        return new NextResponse('An offering with this course, term, and section already exists', { status: 400 });
      }
      return new NextResponse('Database connection error', { status: 500 });
    }
  } catch (error) {
    console.error('Error in POST /offerings:', error);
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
      return new NextResponse('Course Offering ID is required', { status: 400 });
    }
    const body = await request.json();
    const { courseId, termId, section, seats, status, startDate, endDate, syllabusUrl } = body;
    if (!courseId || !termId || !section || seats === undefined || seats === null || !status || !startDate || !endDate) {
      return new NextResponse('Missing required fields: courseId, termId, section, seats, status, startDate, and endDate are required', { status: 400 });
    }

    // Validate seats is not negative
    if (seats < 0) {
      return new NextResponse('Seats cannot be negative', { status: 400 });
    }

    // Validate start date is not after end date
    if (startDate && endDate) {
      const startDateObj = new Date(startDate);
      const endDateObj = new Date(endDate);
      if (startDateObj > endDateObj) {
        return new NextResponse('Start date cannot be after end date', { status: 400 });
      }
    }

    const updatedOffering = await db.update(courseOfferings)
      .set({
        courseId,
        termId,
        section,
        seats,
        status,
        startDate,
        endDate,
        syllabusUrl,
      })
      .where(eq(courseOfferings.id, id))
      .returning();
    if (!updatedOffering.length) {
      return new NextResponse('Course offering not found', { status: 404 });
    }
    return NextResponse.json(updatedOffering[0]);
  } catch (error) {
    console.error('Error updating course offering:', error);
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
      return new NextResponse('Course Offering ID is required', { status: 400 });
    }
    const deletedOffering = await db.delete(courseOfferings)
      .where(eq(courseOfferings.id, id))
      .returning();
    if (!deletedOffering.length) {
      return new NextResponse('Course offering not found', { status: 404 });
    }
    return NextResponse.json(deletedOffering[0]);
  } catch (error) {
    console.error('Error deleting course offering:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 