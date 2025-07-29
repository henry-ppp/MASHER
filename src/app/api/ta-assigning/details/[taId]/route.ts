import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications } from '@/db/schema';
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
    const availableHours = 40 - currentLoad;

    // Mock application data (replace with actual query when schema is implemented)
    const mockApplicationData = {
      id: 'mock-id',
      taApplicationId: ta.applicationId || 'mock-application-id',
      termId: 'mock-term-id',
      studentNumber: '12345678',
      programLevel: 'graduate' as const,
      yearStanding: '2nd year',
      major: 'Computer Science',
      gpa: 3.85,
      percentage: 85.50,
      department: 'Computer Science',
      preferredDomains: ['computer-science', 'mathematics'],
      preferredTerms: ['2024W1', '2024W2'],
      preferredCourses: ['course-1', 'course-2'],
      coursePriorities: ['1', '2'],
      courseDisplayNames: ['CPSC 110', 'CPSC 121'],
      taSummary: 'Experienced TA with strong background in computer science fundamentals. Previously TA\'d for CPSC 110 and CPSC 121. Excellent communication skills and patient with students.',
      skills: ['Python', 'Java', 'JavaScript', 'Teaching', 'Debugging'],
      qualifications: ['MSc Computer Science', 'BSc Computer Science'],
      relevantCourses: ['CPSC 110', 'CPSC 121', 'CPSC 210'],
      teachingExperience: '2 years as TA for introductory programming courses. Led weekly labs and office hours.',
      status: 'submitted' as const,
      createdAt: '2024-01-15T10:00:00Z',
      updatedAt: '2024-01-20T14:30:00Z',
      submittedAt: '2024-01-20T14:30:00Z',
    };

    const detailedTA = {
      id: ta.id,
      name: ta.name,
      email: ta.email,
      currentLoad,
      availableHours,
      qualification: 'graduate', // Mock qualification
      applicationData: mockApplicationData,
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