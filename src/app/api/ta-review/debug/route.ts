import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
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

    // Get basic counts
    const taApplicationsCount = await db
      .select({ count: schema.taApplications.id })
      .from(schema.taApplications);

    const applicationDataCount = await db
      .select({ count: schema.applicationData.id })
      .from(schema.applicationData);

    const usersCount = await db
      .select({ count: schema.users.id })
      .from(schema.users);

    // Get some sample data
    const sampleApplications = await db
      .select({
        id: schema.taApplications.id,
        applicantId: schema.taApplications.applicantId,
        status: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
      })
      .from(schema.taApplications)
      .limit(5);

    return NextResponse.json({
      counts: {
        taApplications: taApplicationsCount.length,
        applicationData: applicationDataCount.length,
        users: usersCount.length,
      },
      sampleApplications,
    });

  } catch (error) {
    console.error('Error in debug endpoint:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 