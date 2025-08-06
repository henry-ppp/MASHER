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

    // Fetch TA applications with related data
    const applications = await db
      .select({
        id: schema.taApplications.id,
        studentName: schema.users.preferredName,
        studentNumber: schema.applicationData.studentNumber,
        email: schema.users.ubcEmail,
        program: schema.applicationData.major,
        gpa: schema.applicationData.gpa,
        status: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
        preferredCourses: schema.applicationData.preferredCourses,
        experience: schema.applicationData.taSummary,
        applicantId: schema.taApplications.applicantId,
      })
      .from(schema.taApplications)
      .leftJoin(schema.applicationData, eq(schema.taApplications.id, schema.applicationData.taApplicationId))
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .orderBy(desc(schema.taApplications.appliedAt));

    // Transform the data to match the frontend interface
    const transformedApplications = applications.map(app => ({
      id: app.id,
      studentName: app.studentName || 'Unknown Student',
      studentNumber: app.studentNumber || 'N/A',
      email: app.email || 'No email available',
      program: app.program || 'Not specified',
      gpa: app.gpa || 0,
      status: app.status,
      appliedAt: app.appliedAt.toISOString(),
      preferredCourses: app.preferredCourses || [],
      experience: app.experience || 'No experience specified',
    }));

    console.log('Debug: Found applications:', transformedApplications.length);
    console.log('Debug: Raw applications:', applications.length);

    return NextResponse.json(transformedApplications);

  } catch (error) {
    console.error('Error fetching TA applications:', error);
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
    const { applicationId, status } = body;

    if (!applicationId || !status) {
      return NextResponse.json(
        { error: 'Missing required fields: applicationId, status' },
        { status: 400 }
      );
    }

    // Update the TA application status
    await db
      .update(schema.taApplications)
      .set({ 
        status: status,
        reviewedBy: payload.userId,
        reviewedAt: new Date()
      })
      .where(eq(schema.taApplications.id, applicationId));

    return NextResponse.json({ 
      message: 'TA application status updated successfully',
      applicationId,
      status 
    });

  } catch (error) {
    console.error('Error updating TA application:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 