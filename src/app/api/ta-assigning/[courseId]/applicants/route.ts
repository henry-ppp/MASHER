import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { eq, and, not, isNull, inArray } from 'drizzle-orm';
import { verifyToken } from '@/lib/auth/jwt';

export async function GET(
  request: NextRequest,
  { params }: { params: { courseId: string } }
) {
  try {
    // Verify authentication
    const authHeader = request.headers.get('authorization');
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.substring(7);
    const payload = verifyToken(token);
    
    if (!payload || !payload.roles.includes('ta_scheduler')) {
      return NextResponse.json({ error: 'Access denied. TA Scheduler role required.' }, { status: 403 });
    }

    // Get all users who have applied to be TAs (general applications)
    // We need to find users who have TA applications in the system
    const taApplications = await db
      .select({
        applicationId: schema.taApplications.id,
        applicantId: schema.taApplications.applicantId,
        status: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
        cvUrl: schema.taApplications.cvUrl,
        coverLetter: schema.taApplications.coverLetter,
        // User data
        userId: schema.users.id,
        firstName: schema.users.legalFirst,
        lastName: schema.users.legalLast,
        preferredName: schema.users.preferredName,
        email: schema.users.ubcEmail,
        phone: schema.users.phone,
        username: schema.users.username,
        isVerified: schema.users.isVerified,
        createdAt: schema.users.createdAt,
      })
      .from(schema.taApplications)
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .where(eq(schema.taApplications.status, 'pending')); // Only pending applications

    // Get all accepted allocations for these applicants (separate query to get accurate counts)
    const applicantIds = taApplications.map(app => app.applicantId);
    const allAllocations = applicantIds.length > 0 ? await db
      .select({
        applicantId: schema.taApplications.applicantId,
        allocationId: schema.taAllocations.id,
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
      })
      .from(schema.taAllocations)
      .innerJoin(schema.taApplications, eq(schema.taAllocations.applicationId, schema.taApplications.id))
      .where(
        and(
          inArray(schema.taApplications.applicantId, applicantIds),
          eq(schema.taAllocations.status, 'accepted')
        )
      ) : [];

    // Group by applicant to handle multiple allocations
    const applicantMap = new Map();
    
    for (const app of taApplications) {
      const key = app.applicantId;
      
      if (!applicantMap.has(key)) {
        applicantMap.set(key, {
          id: app.applicantId,
          applicationId: app.applicationId,
          name: app.preferredName || (app.firstName && app.lastName ? `${app.firstName} ${app.lastName}` : app.email || 'Unknown'),
          email: app.email,
          phone: app.phone,
          username: app.username,
          isVerified: app.isVerified,
          memberSince: app.createdAt,
          status: app.status,
          appliedAt: app.appliedAt,
          cvUrl: app.cvUrl,
          coverLetter: app.coverLetter,
          isAllocated: false,
          totalAllocatedHours: 0,
          allocationCount: 0,
        });
      }
    }

    // Now count all accepted allocations for each applicant
    for (const allocation of allAllocations) {
      if (applicantMap.has(allocation.applicantId)) {
        const applicant = applicantMap.get(allocation.applicantId);
        applicant.isAllocated = true;
        applicant.totalAllocatedHours += allocation.assignedHours || 0;
        applicant.allocationCount += 1;
      }
    }

    // Debug logging
    console.log('Debug - Allocations found:', allAllocations.length);
    console.log('Debug - Applicant allocation counts:', Array.from(applicantMap.entries()).map(([id, app]) => ({
      id,
      name: app.name,
      allocationCount: app.allocationCount,
      totalHours: app.totalAllocatedHours
    })));

    // Convert to array and filter out over-allocated TAs (limit to 2 courses max)
    const availableApplicants = Array.from(applicantMap.values())
      .filter(applicant => applicant.allocationCount < 2) // Strict 2-course limit
      .map(applicant => {
        // Calculate member duration
        const memberSince = new Date(applicant.memberSince);
        const now = new Date();
        const monthsSince = Math.floor((now.getTime() - memberSince.getTime()) / (1000 * 60 * 60 * 24 * 30));
        const memberDuration = monthsSince < 1 ? 'Less than 1 month' : 
                              monthsSince < 12 ? `${monthsSince} month${monthsSince !== 1 ? 's' : ''}` :
                              `${Math.floor(monthsSince / 12)} year${Math.floor(monthsSince / 12) !== 1 ? 's' : ''}`;

        return {
          ...applicant,
          memberDuration,
          currentLoad: applicant.totalAllocatedHours,
          coursesAssigned: applicant.allocationCount,
          canAssign: applicant.allocationCount < 2, // Explicit flag for frontend
        };
      });

    return NextResponse.json({
      applicants: availableApplicants,
      summary: {
        totalApplicants: availableApplicants.length,
        unallocatedApplicants: availableApplicants.filter(a => !a.isAllocated).length,
        partiallyAllocatedApplicants: availableApplicants.filter(a => a.isAllocated && a.allocationCount < 2).length,
      },
    });

  } catch (error) {
    console.error('Error fetching applicants:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
} 