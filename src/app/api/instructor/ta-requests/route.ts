import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taRequests, courseOfferings, courses, terms, instructors } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    // Get instructor's TA requests
    const instructorRequests = await db
      .select({
        id: taRequests.id,
        offeringId: taRequests.offeringId,
        status: taRequests.status,
        numberOfTAs: taRequests.numberOfTAs,
        totalHours: taRequests.totalHours,
        requiredSkills: taRequests.requiredSkills,
        requestedAt: taRequests.requestedAt,
        updatedAt: taRequests.updatedAt,
      })
      .from(taRequests)
      .where(
        and(
          eq(taRequests.requestedBy, payload.userId),
          eq(taRequests.isDeleted, false)
        )
      )
      .orderBy(desc(taRequests.requestedAt));

    return NextResponse.json(instructorRequests);
  } catch (error) {
    console.error('Error fetching instructor TA requests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('instructor')) {
      return NextResponse.json({ error: 'Access denied. Instructor role required.' }, { status: 403 });
    }

    const body = await request.json();
    const {
      offeringId,
      numberOfTAs,
      totalHours,
      requiredSkills,
      status = 'submitted', // Default to submitted, not draft
      additionalRequirements,
      preferredSchedule,
      priority,
      deadline,
      contactPreference,
    } = body;

    // Validate required fields
    if (!offeringId || !numberOfTAs || !totalHours || !requiredSkills) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Validate ranges
    if (numberOfTAs < 1 || numberOfTAs > 10) {
      return NextResponse.json(
        { error: 'Number of TAs must be between 1 and 10' },
        { status: 400 }
      );
    }

    if (totalHours < 1 || totalHours > 200) {
      return NextResponse.json(
        { error: 'Total hours must be between 1 and 200' },
        { status: 400 }
      );
    }

    if (requiredSkills.length === 0) {
      return NextResponse.json(
        { error: 'At least one required skill must be specified' },
        { status: 400 }
      );
    }

    // Check if instructor is assigned to this course offering
    const instructorAssignment = await db
      .select()
      .from(instructors)
      .where(
        and(
          eq(instructors.userId, payload.userId),
          eq(instructors.courseOfferingId, offeringId)
        )
      );

    if (instructorAssignment.length === 0) {
      return NextResponse.json(
        { error: 'You are not assigned to this course offering' },
        { status: 403 }
      );
    }

    // Check for existing active request (only if creating a draft)
    if (status === 'draft') {
      const existingRequest = await db
        .select()
        .from(taRequests)
        .where(
          and(
            eq(taRequests.offeringId, offeringId),
            eq(taRequests.requestedBy, payload.userId),
            eq(taRequests.isDeleted, false),
            eq(taRequests.status, 'draft')
          )
        );

      if (existingRequest.length > 0) {
        return NextResponse.json(
          { error: 'You already have a draft request for this course offering' },
          { status: 409 }
        );
      }
    }

    // Create new TA request
    const [newRequest] = await db
      .insert(taRequests)
      .values({
        offeringId,
        requestedBy: payload.userId,
        status: status, // Use the status from request body (defaults to 'submitted')
        numberOfTAs,
        totalHours,
        requiredSkills,
        requestedAt: new Date(),
        updatedAt: new Date(),
      })
      .returning({
        id: taRequests.id,
        offeringId: taRequests.offeringId,
        status: taRequests.status,
        numberOfTAs: taRequests.numberOfTAs,
        totalHours: taRequests.totalHours,
        requiredSkills: taRequests.requiredSkills,
        requestedAt: taRequests.requestedAt,
        updatedAt: taRequests.updatedAt,
      });

    return NextResponse.json(newRequest, { status: 201 });
  } catch (error) {
    console.error('Error creating TA request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 