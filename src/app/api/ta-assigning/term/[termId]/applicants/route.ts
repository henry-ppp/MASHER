import { NextRequest, NextResponse } from 'next/server';
import { db, schema } from '@/db';
import { courseOfferings, courses, terms } from '@/db/schema/academic';
import { taAllocations, taRequests, taApplications } from '@/db/schema/taFlow';
import { eq, and } from 'drizzle-orm';

export async function GET(
  req: NextRequest,
  { params }: { params: { termId: string } }
) {
  try {
    const termId = params.termId;
    
    if (!termId) {
      return NextResponse.json(
        { error: 'Term ID is required' },
        { status: 400 }
      );
    }

    // Fetch all TAs assigned to any course in the specified term
    const query = db
      .select({
        id: schema.users.id,
        firstName: schema.users.legalFirst,
        lastName: schema.users.legalLast,
        preferredName: schema.users.preferredName,
        email: schema.users.ubcEmail,
      })
      .from(schema.users)
      .innerJoin(taApplications, eq(schema.users.id, taApplications.applicantId))
      .innerJoin(taAllocations, eq(taApplications.id, taAllocations.applicationId))
      .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
      .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
      .innerJoin(courses, eq(courseOfferings.courseId, courses.id))
      .innerJoin(terms, eq(courseOfferings.termId, terms.id))
      .where(eq(terms.id, termId));

    const applicants = await query;
    
    // Remove duplicates (same TA might be assigned to multiple courses in the term)
    const uniqueApplicants = applicants.filter(
      (applicant, index, self) => 
        index === self.findIndex(a => a.id === applicant.id)
    );

    // Format the name like other endpoints
    const formattedApplicants = uniqueApplicants.map(applicant => ({
      id: applicant.id,
      name: applicant.preferredName || (applicant.firstName && applicant.lastName ? `${applicant.firstName} ${applicant.lastName}` : applicant.email || 'Unknown'),
      email: applicant.email,
    }));

    return NextResponse.json({ applicants: formattedApplicants });
  } catch (error) {
    console.error('Error fetching TAs for term:', error);
    return NextResponse.json(
      { error: 'Failed to fetch TAs for term' },
      { status: 500 }
    );
  }
} 