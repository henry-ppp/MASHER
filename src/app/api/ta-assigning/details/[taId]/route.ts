import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications, applicationData } from '@/db/schema';
import { eq, and, sql, or } from 'drizzle-orm';

export async function GET(
  req: NextRequest,
  { params }: { params: { taId: string } }
) {
  try {
    const taId = params.taId;

    // Get TA user and application data
    const taData = await db
      .select({
        id: users.id,
        name: sql<string>`CONCAT(${users.legalFirst}, ' ', ${users.legalLast})`.as('name'),
        email: users.ubcEmail,
        totalAssignedHours: taApplications.totalAssignedHours,
        applicationId: taApplications.id,
      })
      .from(users)
      .innerJoin(roles, and(eq(users.id, roles.userId), or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))))
      .leftJoin(taApplications, eq(users.id, taApplications.applicantId))
      .where(eq(users.id, taId))
      .limit(1);

    if (taData.length === 0) {
      return NextResponse.json({ error: 'TA not found' }, { status: 404 });
    }

    const ta = taData[0];
    const currentLoad = ta.totalAssignedHours || 0;
    const availableHours = 12 - currentLoad; // Changed from 40 to 12 to match the system

    // Get real application data from the database
    let realApplicationData = null;
    if (ta.applicationId) {
      realApplicationData = await db.query.applicationData.findFirst({
        where: eq(applicationData.taApplicationId, ta.applicationId),
      });
    }

    // If no real application data found, return basic TA info
    if (!realApplicationData) {
      const basicTA = {
        id: ta.id,
        name: ta.name,
        email: ta.email,
        currentLoad,
        availableHours,
        qualification: 'graduate', // Default qualification
        applicationData: null,
        totalAssignedHours: ta.totalAssignedHours,
        applicationId: ta.applicationId,
      };
      return NextResponse.json(basicTA);
    }

    // Transform the real application data to match the expected format
    const transformedApplicationData = {
      id: realApplicationData.id,
      taApplicationId: realApplicationData.taApplicationId,
      termId: realApplicationData.termId,
      studentNumber: realApplicationData.studentNumber,
      programLevel: realApplicationData.programLevel,
      yearStanding: realApplicationData.yearStanding,
      major: realApplicationData.major,
      gpa: realApplicationData.gpa ? parseFloat(realApplicationData.gpa) : null,
      percentage: realApplicationData.percentage ? parseFloat(realApplicationData.percentage) : null,
      department: realApplicationData.department,
      preferredDomains: realApplicationData.preferredDomains || [],
      preferredTerms: realApplicationData.preferredTerms || [],
      preferredCourses: realApplicationData.preferredCourses || [],
      coursePriorities: realApplicationData.coursePriorities || [],
      courseDisplayNames: realApplicationData.courseDisplayNames || [],
      taSummary: realApplicationData.taSummary,
      skills: realApplicationData.skills || [],
      qualifications: realApplicationData.qualifications || [],
      relevantCourses: realApplicationData.relevantCourses || [],
      teachingExperience: realApplicationData.teachingExperience,
      status: realApplicationData.status,
      createdAt: realApplicationData.createdAt?.toISOString(),
      updatedAt: realApplicationData.updatedAt?.toISOString(),
      submittedAt: realApplicationData.submittedAt?.toISOString(),
    };

    const detailedTA = {
      id: ta.id,
      name: ta.name,
      email: ta.email,
      currentLoad,
      availableHours,
      qualification: realApplicationData.programLevel === 'graduate' ? 'graduate' : 'undergraduate',
      applicationData: transformedApplicationData,
      totalAssignedHours: ta.totalAssignedHours,
      applicationId: ta.applicationId,
    };

    return NextResponse.json(detailedTA);
  } catch (error) {
    console.error('Failed to fetch TA details:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TA details' },
      { status: 500 }
    );
  }
} 