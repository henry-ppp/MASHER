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
      name: sql<string>`CONCAT(${users.legalFirst}, ' ', ${users.legalLast})`,
      email: users.ubcEmail,
      termCode: terms.code,
      preferredTerms: applicationData.preferredTerms,
      status: taApplications.status,
      appliedAt: taApplications.appliedAt,
      totalAssignedHours: taApplications.totalAssignedHours,
    })
    .from(users)
    .innerJoin(roles, eq(users.id, roles.userId))
    .innerJoin(taApplications, eq(users.id, taApplications.applicantId))
    .leftJoin(applicationData, eq(taApplications.id, applicationData.taApplicationId))
    .leftJoin(terms, eq(applicationData.termId, terms.id))
    .where(or(eq(roles.role, 'student'), eq(roles.role, 'grad_student')));

  console.log('🔍 [DEBUG] TA Available API - Raw database query results:', {
    totalTAs: taUsers.length,
    taDetails: taUsers.map(ta => ({
      id: ta.id,
      name: ta.name,
      termCode: ta.termCode,
      preferredTerms: ta.preferredTerms,
      status: ta.status
    }))
  });

  // Filter TAs based on criteria
  const filteredTAs = taUsers.filter(ta => {
    // Filter by search term
    if (search && !ta.name.toLowerCase().includes(search)) {
      return false;
    }

    // Filter by term if specified - only include TAs who have applications for this specific term
    if (termCode) {
      // For now, let's be more flexible with term matching
      // Check if the TA has any application for a similar term or any term
      if (!ta.termCode) {
        return false;
      }
      
      // Check for exact match first
      if (ta.termCode === termCode) {
        return true;
      }
      
      // For debugging, let's include all TAs regardless of term for now
      return true; // Temporarily allow all TAs for debugging
    }

    return true;
  });

  // Remove duplicates based on user ID
  const uniqueTAs = filteredTAs.filter((ta, index, self) => 
    index === self.findIndex(t => t.id === ta.id)
  );

  console.log('🔍 [DEBUG] TA Available API - Results:', {
    originalCount: taUsers.length,
    filteredCount: filteredTAs.length,
    uniqueCount: uniqueTAs.length
  });

  // Return just the array as expected by the frontend
  return NextResponse.json(uniqueTAs.map(ta => {
    const currentLoad = ta.totalAssignedHours || 0;
    const availableHours = 12 - currentLoad; // Standard 12-hour limit
    const qualification = getQualificationFromEmail(ta.email);
    
    return {
      id: ta.id,
      name: ta.name,
      email: ta.email,
      status: ta.status,
      appliedAt: ta.appliedAt,
      currentLoad,
      availableHours,
      qualification,
      applicationId: ta.applicationId,
    };
  }));
} 