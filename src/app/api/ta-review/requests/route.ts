import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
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
    
    if (!payload || !payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    // Fetch TA requests with related data
    const taRequests = await db
      .select({
        id: schema.taRequests.id,
        courseCode: schema.courses.subject,
        courseNumber: schema.courses.number,
        courseTitle: schema.courses.title,
        instructor: schema.users.preferredName,
        instructorEmail: schema.users.ubcEmail,
        requestedTAs: schema.taRequests.numberOfTAs,
        hoursPerWeek: schema.taRequests.totalHours,
        status: schema.taRequests.status,
        submittedAt: schema.taRequests.requestedAt,
        priority: schema.taRequests.requiredSkills,
        offeringId: schema.taRequests.offeringId,
        requestedBy: schema.taRequests.requestedBy,
      })
      .from(schema.taRequests)
      .innerJoin(schema.courseOfferings, eq(schema.taRequests.offeringId, schema.courseOfferings.id))
      .innerJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
      .innerJoin(schema.users, eq(schema.taRequests.requestedBy, schema.users.id))
      .where(eq(schema.taRequests.status, 'submitted'))
      .orderBy(desc(schema.taRequests.requestedAt));

    // Transform the data to match the frontend interface
    const transformedRequests = taRequests.map(request => ({
      id: request.id,
      courseCode: `${request.courseCode} ${request.courseNumber}`,
      courseTitle: request.courseTitle,
      instructor: request.instructor || request.instructorEmail,
      requestedTAs: request.requestedTAs,
      hoursPerWeek: request.hoursPerWeek,
      status: request.status,
      submittedAt: request.submittedAt.toISOString(),
      priority: request.priority && request.priority.length > 0 ? 'high' : 'medium', // Simple priority logic
    }));

    return NextResponse.json(transformedRequests);

  } catch (error) {
    console.error('Error fetching TA requests:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function PATCH(request: NextRequest) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('ta_scheduler') && !payload.roles.includes('admin') && !payload.roles.includes('super_admin')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    const body = await request.json();
    const { requestId, status } = body;

    if (!requestId || !status) {
      return NextResponse.json(
        { error: 'Missing required fields: requestId, status' },
        { status: 400 }
      );
    }

    // Update the TA request status
    await db
      .update(schema.taRequests)
      .set({ 
        status: status,
        updatedAt: new Date()
      })
      .where(eq(schema.taRequests.id, requestId));

    return NextResponse.json({ 
      message: 'TA request status updated successfully',
      requestId,
      status 
    });

  } catch (error) {
    console.error('Error updating TA request:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 