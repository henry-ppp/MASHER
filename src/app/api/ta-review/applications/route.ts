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

    // First, fetch TA applications with basic data (no allocations to avoid duplicates)
    const applications = await db
      .select({
        id: schema.taApplications.id,
        studentName: schema.users.preferredName,
        studentNumber: schema.applicationData.studentNumber,
        email: schema.users.ubcEmail,
        program: schema.applicationData.major,
        gpa: schema.applicationData.gpa,
        percentage: schema.applicationData.percentage,
        programLevel: schema.applicationData.programLevel,
        yearStanding: schema.applicationData.yearStanding,
        department: schema.applicationData.department,
        status: schema.taApplications.status,
        appliedAt: schema.taApplications.appliedAt,
        preferredCourses: schema.applicationData.preferredCourses,
        courseDisplayNames: schema.applicationData.courseDisplayNames,
        preferredDomains: schema.applicationData.preferredDomains,
        preferredTerms: schema.applicationData.preferredTerms,
        coursePriorities: schema.applicationData.coursePriorities,
        experience: schema.applicationData.taSummary,
        skills: schema.applicationData.skills,
        qualifications: schema.applicationData.qualifications,
        relevantCourses: schema.applicationData.relevantCourses,
        teachingExperience: schema.applicationData.teachingExperience,
        applicantId: schema.taApplications.applicantId,
      })
      .from(schema.taApplications)
      .leftJoin(schema.applicationData, eq(schema.taApplications.id, schema.applicationData.taApplicationId))
      .leftJoin(schema.users, eq(schema.taApplications.applicantId, schema.users.id))
      .orderBy(desc(schema.taApplications.appliedAt));

    // Then, fetch allocation data separately for each application
    const allocationData = await db
      .select({
        applicationId: schema.taAllocations.applicationId,
        allocationId: schema.taAllocations.id,
        allocationStatus: schema.taAllocations.status,
        assignedHours: schema.taAllocations.assignedHours,
        dutyName: schema.taAllocations.dutyName,
        courseSubject: schema.courses.subject,
        courseNumber: schema.courses.number,
        courseTitle: schema.courses.title,
        section: schema.courseOfferings.section,
        termCode: schema.terms.code,
      })
      .from(schema.taAllocations)
      .leftJoin(schema.taRequests, eq(schema.taAllocations.requestId, schema.taRequests.id))
      .leftJoin(schema.courseOfferings, eq(schema.taRequests.offeringId, schema.courseOfferings.id))
      .leftJoin(schema.courses, eq(schema.courseOfferings.courseId, schema.courses.id))
      .leftJoin(schema.terms, eq(schema.courseOfferings.termId, schema.terms.id));

    // Group allocations by application ID
    const allocationsByApplication = allocationData.reduce((acc, allocation) => {
      if (!acc[allocation.applicationId]) {
        acc[allocation.applicationId] = [];
      }
      acc[allocation.applicationId].push({
        allocationId: allocation.allocationId,
        allocationStatus: allocation.allocationStatus,
        assignedHours: allocation.assignedHours,
        dutyName: allocation.dutyName,
        courseCode: allocation.courseSubject + ' ' + allocation.courseNumber,
        courseName: allocation.courseTitle,
        sectionCode: allocation.section,
        termCode: allocation.termCode,
      });
      return acc;
    }, {} as Record<string, any[]>);

    // Transform the data to match the frontend interface
    const transformedApplications = applications.map(app => {
      const allocations = allocationsByApplication[app.id] || [];
      
      return {
        id: app.id,
        studentName: app.studentName || 'Unknown Student',
        studentNumber: app.studentNumber || 'N/A',
        email: app.email || 'No email available',
        program: app.program || 'Not specified',
        gpa: app.gpa || 0,
        percentage: app.percentage || 0,
        programLevel: app.programLevel || 'Not specified',
        yearStanding: app.yearStanding || 'Not specified',
        department: app.department || 'Not specified',
        status: app.status,
        appliedAt: app.appliedAt.toISOString(),
        preferredCourses: app.courseDisplayNames || app.preferredCourses || [],
        preferredDomains: app.preferredDomains || [],
        preferredTerms: app.preferredTerms || [],
        coursePriorities: app.coursePriorities || [],
        experience: app.experience || 'No experience specified',
        skills: app.skills || [],
        qualifications: app.qualifications || [],
        relevantCourses: app.relevantCourses || [],
        teachingExperience: app.teachingExperience || 'No teaching experience specified',
        // Allocation information - now an array of all allocations
        allocations: allocations,
      };
    });

    console.log('Debug: Found applications:', transformedApplications.length);
    console.log('Debug: Raw applications:', applications.length);
    console.log('Debug: Sample application data:', transformedApplications.slice(0, 2).map(app => ({
      id: app.id,
      studentName: app.studentName,
      allocationsCount: app.allocations.length,
      preferredCourses: app.preferredCourses,
    })));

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