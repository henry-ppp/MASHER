import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { courseOfferings, courses, terms, courseMeetings } from '@/db/schema/academic';
import { eq, gte } from 'drizzle-orm';
import { withCreateAuditLog, withUpdateAuditLog, withDeleteAuditLog } from '@/utils/withAuditLog';

function getTokenFromHeader(request: Request) {
  const authHeader = request.headers.get('authorization');
  if (!authHeader?.startsWith('Bearer ')) {
    return null;
  }
  return authHeader.substring(7);
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const courseId = searchParams.get('courseId');
    const termCode = searchParams.get('termCode');
    
    const currentDate = new Date();
    
    // Build the base query for offerings
    let offeringsQuery = db.select().from(courseOfferings).where(eq(courseOfferings.isDeleted, false));
    
    // Get all courses and terms that haven't ended yet
    const coursesData = await db.select().from(courses);
    let termsData = await db
      .select()
      .from(terms)
      .where(gte(terms.endDate, currentDate));

    // If termCode is provided, filter terms by term code
    if (termCode) {
      termsData = termsData.filter(term => term.code === termCode);
    }

    // Get offerings
    const offerings = await offeringsQuery;

    // Map the data to include related course and term, but only for non-ended terms
    let offeringsWithRelations = offerings.map(offering => {
      const course = coursesData.find(c => c.id === offering.courseId);
      const term = termsData.find(t => t.id === offering.termId);

      if (!course || !term) {
        // If term is not found in termsData, it means the term has ended or doesn't match the filter
        return null;
      }

      return {
        ...offering,
        course,
        term
      };
    }).filter(Boolean); // Remove any null entries

    // If courseId is provided, filter by course
    if (courseId) {
      offeringsWithRelations = offeringsWithRelations.filter(offering => offering.courseId === courseId);
    }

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

    const auditResult = await withCreateAuditLog(
      async () => {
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
          return newOffering;
        } catch (dbError: any) {
          console.error('Database error:', dbError);
          if (dbError.code === '23505' && dbError.constraint === 'uq_offering_course_term_sec') {
            throw new Error('An offering with this course, term, and section already exists');
          }
          throw new Error('Database connection error');
        }
      },
      {
        id: payload.userId,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.username,
        legalFirstName: payload.username
      },
      'course_offerings',
      {
        courseId: body.courseId,
        termId: body.termId,
        section: body.section,
        seats: body.seats || 0,
        status: body.status || 'draft',
        startDate: body.startDate || null,
        endDate: body.endDate || null,
        syllabusUrl: body.syllabusUrl || null
      }
    );

    if (!auditResult.success) {
      return new NextResponse(auditResult.error || 'Database error', { status: 500 });
    }

    return NextResponse.json(auditResult.data, { status: 201 });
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

    // Get the current offering state for audit logging
    const currentOffering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, id));

    if (currentOffering.length === 0) {
      return new NextResponse('Course offering not found', { status: 404 });
    }

    const auditResult = await withUpdateAuditLog(
      async () => {
        return await db.update(courseOfferings)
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
      },
      {
        id: payload.userId,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.username,
        legalFirstName: payload.username
      },
      'course_offerings',
      {
        courseId,
        termId,
        section,
        seats,
        status,
        startDate,
        endDate,
        syllabusUrl,
        offeringId: id
      },
      currentOffering[0]
    );

    if (!auditResult.success) {
      return new NextResponse('Database error', { status: 500 });
    }

    return NextResponse.json(auditResult.data[0]);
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

    // Get the current offering state for audit logging
    const currentOffering = await db
      .select()
      .from(courseOfferings)
      .where(eq(courseOfferings.id, id));

    if (currentOffering.length === 0) {
      return new NextResponse('Course offering not found', { status: 404 });
    }

    const auditResult = await withDeleteAuditLog(
      async () => {
        return await db.delete(courseOfferings)
          .where(eq(courseOfferings.id, id))
          .returning();
      },
      {
        id: payload.userId,
        email: payload.email,
        roles: payload.roles,
        preferredName: payload.username,
        legalFirstName: payload.username
      },
      'course_offerings',
      currentOffering[0]
    );

    if (!auditResult.success) {
      return new NextResponse('Database error', { status: 500 });
    }

    return NextResponse.json(auditResult.data[0]);
  } catch (error) {
    console.error('Error deleting course offering:', error);
    return new NextResponse('Internal Server Error', { status: 500 });
  }
} 