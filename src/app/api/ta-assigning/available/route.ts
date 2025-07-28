import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications } from '@/db/schema';
import { eq, and, sql, or } from 'drizzle-orm';

const mockQualifications = ['undergrad', 'masters', 'phd'];

// Helper function to get consistent qualification based on email
function getQualificationFromEmail(email: string): string {
  // Use a simple hash of the email to get consistent qualification
  let hash = 0;
  for (let i = 0; i < email.length; i++) {
    const char = email.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return mockQualifications[Math.abs(hash) % mockQualifications.length];
}

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);

  // Parse filters
  const minHours = Number(searchParams.get('minHours')) || 0;
  const maxHours = Number(searchParams.get('maxHours')) || 40;
  const qualification = searchParams.get('qualification') || '';
  const search = searchParams.get('search')?.toLowerCase() || '';

  // Get all users with TA role and their application data
  const taUsers = await db
    .select({
      id: users.id,
      applicationId: taApplications.id,
      name: sql<string>`CONCAT(${users.legalFirst}, ' ', ${users.legalLast})`.as('name'),
      email: users.ubcEmail,
      totalAssignedHours: taApplications.totalAssignedHours,
    })
    .from(users)
    .innerJoin(roles, and(eq(users.id, roles.userId), or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))))
    .leftJoin(taApplications, eq(users.id, taApplications.applicantId));

  // Filter and format
  const filtered = taUsers
    .map((ta) => {
      const currentLoad = ta.totalAssignedHours || 0;
      const availableHours = 12 - currentLoad;
      // Assign a mock qualification based on email for consistency
      const mockQualification = getQualificationFromEmail(ta.email);
      return {
        id: ta.id,
        applicationId: ta.applicationId,
        name: ta.name,
        email: ta.email,
        currentLoad,
        availableHours,
        qualification: mockQualification,
      };
    })
    .filter(ta =>
      ta.availableHours >= minHours &&
      ta.availableHours <= maxHours &&
      (!qualification || ta.qualification === qualification) &&
      (!search ||
        ta.name.toLowerCase().includes(search) ||
        ta.email.toLowerCase().includes(search))
    );

  return NextResponse.json(filtered);
} 