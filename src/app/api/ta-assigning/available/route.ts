import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { users, roles, taApplications, applicationData, terms } from '@/db/schema';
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
  const termCode = searchParams.get('termCode') || '';

  console.log('🔍 [DEBUG] TA Available API - Received filters:', {
    minHours,
    maxHours,
    qualification,
    search,
    termCode
  });

  // Get all users with TA role and their application data
  const taUsers = await db
    .select({
      id: users.id,
      applicationId: taApplications.id,
      name: sql<string>`CONCAT(${users.legalFirst}, ' ', ${users.legalLast})`.as('name'),
      email: users.ubcEmail,
      totalAssignedHours: taApplications.totalAssignedHours,
      termId: applicationData.termId,
      termCode: terms.code,
    })
    .from(users)
    .innerJoin(roles, and(eq(users.id, roles.userId), or(eq(roles.role, 'student'), eq(roles.role, 'grad_student'))))
    .innerJoin(taApplications, eq(users.id, taApplications.applicantId))
    .innerJoin(applicationData, eq(taApplications.id, applicationData.taApplicationId))
    .innerJoin(terms, eq(applicationData.termId, terms.id));

  console.log('🔍 [DEBUG] TA Available API - Raw TA users data:', taUsers.length);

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
        termId: ta.termId,
        termCode: ta.termCode,
      };
    })
    .filter(ta => {
      // Filter by available hours
      if (ta.availableHours < minHours || ta.availableHours > maxHours) {
        return false;
      }
      
      // Filter by qualification
      if (qualification && ta.qualification !== qualification) {
        return false;
      }
      
      // Filter by search term
      if (search && 
          !ta.name.toLowerCase().includes(search) && 
          !ta.email.toLowerCase().includes(search)) {
        return false;
      }
      
      // Filter by term if specified - only include TAs who have applications for this specific term
      if (termCode) {
        if (!ta.termCode || ta.termCode !== termCode) {
          console.log('🔍 [DEBUG] TA Available API - Term filtering: excluding TA', {
            taId: ta.id,
            taName: ta.name,
            taTermCode: ta.termCode,
            requestedTermCode: termCode
          });
          return false;
        }
        console.log('🔍 [DEBUG] TA Available API - Term filtering: including TA', {
          taId: ta.id,
          taName: ta.name,
          taTermCode: ta.termCode,
          requestedTermCode: termCode
        });
      }
      
      return true;
    });

  console.log('🔍 [DEBUG] TA Available API - Filtered results:', {
    totalTAs: taUsers.length,
    filteredTAs: filtered.length,
    termCode
  });

  return NextResponse.json(filtered);
} 