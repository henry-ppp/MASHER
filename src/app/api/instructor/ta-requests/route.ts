import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { taRequests, courseOfferings, courses, terms, instructors } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';
import { withReadAuditLog, withCreateAuditLog, UserContext } from '@/utils/withAuditLog';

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

    // Create user context for audit logging
    const userContext: UserContext = {
      id: payload.userId,
      email: payload.email || 'unknown@example.com',
      roles: payload.roles,
      preferredName: payload.preferredName,
      legalFirstName: payload.legalFirstName
    };

    // Wrap the operation with audit logging
    const result = await withReadAuditLog(
      async () => {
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

        return instructorRequests;
      },
      userContext,
      'Ta_Request',
      { instructorId: payload.userId, action: 'fetch_requests' }
    );

    if (!result.success) {
      return NextResponse.json(
        { error: result.error || 'Internal server error' },
        { status: 500 }
      );
    }

    return NextResponse.json(result.data);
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

    // Create user context for audit logging
    const userContext: UserContext = {
      id: payload.userId,
      email: payload.email || 'unknown@example.com',
      roles: payload.roles,
      preferredName: payload.preferredName,
      legalFirstName: payload.legalFirstName
    };

    // Wrap the operation with audit logging
    const result = await withCreateAuditLog(
      async () => {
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
          throw new Error('You are not assigned to this course offering');
        }

        // Check for existing active request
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
          throw new Error('You already have a draft request for this course offering');
        }

        // Create new TA request
        const [newRequest] = await db
          .insert(taRequests)
          .values({
            offeringId,
            requestedBy: payload.userId,
            status: 'draft',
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

        return newRequest;
      },
      userContext,
      'Ta_Request',
      {
        offeringId,
        numberOfTAs,
        totalHours,
        requiredSkills,
        additionalRequirements,
        preferredSchedule,
        priority,
        deadline,
        contactPreference
      }
    );

    if (!result.success) {
      const errorMessage = result.error || 'Internal server error';
      
      // Handle specific business logic errors
      if (errorMessage.includes('not assigned to this course offering')) {
        return NextResponse.json(
          { error: 'You are not assigned to this course offering' },
          { status: 403 }
        );
      }
      
      if (errorMessage.includes('already have a draft request')) {
        return NextResponse.json(
          { error: 'You already have a draft request for this course offering' },
          { status: 409 }
        );
      }
      
      return NextResponse.json(
        { error: errorMessage },
        { status: 500 }
      );
    }

    return NextResponse.json(result.data, { status: 201 });
  } catch (error) {
    console.error('Error creating TA request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 