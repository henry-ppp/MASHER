import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { applicationData, taApplications, terms } from '@/db/schema';
import { testApplicationData } from '@/lib/seed-data';
import { eq, and } from 'drizzle-orm';
import * as schema from '@/db/schema';

// Only allow in development
function checkEnvironment() {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('Seed endpoints are not available in production');
  }
}

export async function POST() {
  try {
    checkEnvironment();

    // Get existing data for linking
    const existingApplications = await db.select().from(taApplications);
    const existingTerms = await db.select().from(terms);

    if (existingApplications.length === 0) {
      return NextResponse.json(
        { error: 'No TA applications found. Please seed TA flow first.' },
        { status: 400 }
      );
    }

    if (existingTerms.length === 0) {
      return NextResponse.json(
        { error: 'No terms found. Please seed terms first.' },
        { status: 400 }
      );
    }

    // First, fix existing assignments that don't have applicationData
    console.log('🔧 Fixing existing assignments without applicationData...');
    
    // Find all TA applications that don't have corresponding applicationData
    const applicationsWithoutData = await db
      .select({
        applicationId: taApplications.id,
        applicantId: taApplications.applicantId,
        status: taApplications.status,
      })
      .from(taApplications)
      .leftJoin(applicationData, eq(taApplications.id, applicationData.taApplicationId))
      .where(eq(applicationData.taApplicationId, null));

    console.log(`Found ${applicationsWithoutData.length} applications without applicationData`);

    let fixedCount = 0;

    for (const app of applicationsWithoutData) {
      // Get the offering info from the allocation and request
      const allocationWithRequest = await db
        .select({
          allocationId: schema.taAllocations.id,
          requestId: schema.taAllocations.requestId,
          offeringId: schema.taRequests.offeringId,
        })
        .from(schema.taAllocations)
        .innerJoin(schema.taRequests, eq(schema.taAllocations.requestId, schema.taRequests.id))
        .where(eq(schema.taAllocations.applicationId, app.applicationId))
        .limit(1);

      if (allocationWithRequest.length > 0) {
        const { offeringId } = allocationWithRequest[0];
        
        // Get the offering to get the termId
        const offering = await db.query.courseOfferings.findFirst({
          where: eq(schema.courseOfferings.id, offeringId),
        });

        if (offering) {
          // Check if applicationData already exists for this application and term
          const existingApplicationData = await db.query.applicationData.findFirst({
            where: and(
              eq(applicationData.taApplicationId, app.applicationId),
              eq(applicationData.termId, offering.termId)
            ),
          });

          // Only create applicationData if it doesn't already exist
          if (!existingApplicationData) {
            await db.insert(applicationData).values({
              taApplicationId: app.applicationId,
              termId: offering.termId,
              studentNumber: '00000000', // Placeholder
              programLevel: 'graduate', // Default value
              yearStanding: '1st year', // Default value
              major: 'Computer Science', // Default value
              gpa: null,
              percentage: null,
              department: 'Computer Science',
              preferredDomains: [],
              preferredTerms: [],
              preferredCourses: [],
              coursePriorities: [],
              courseDisplayNames: [],
              taSummary: 'Assigned via scheduler',
              skills: [],
              qualifications: [],
              relevantCourses: [],
              teachingExperience: '',
              status: 'submitted',
              createdAt: new Date(),
              updatedAt: new Date(),
              submittedAt: new Date(),
            });
            fixedCount++;
          }
        }
      }
    }

    console.log(`Fixed ${fixedCount} existing assignments`);

    // Now seed the regular application data
    console.log('🌱 Seeding regular application data...');
    
    // Link and insert application data
    const linkedApplicationData = testApplicationData.map((appData, index) => {
      // Find the 2025W1 term for all TAs since they all prefer 2025W1
      const term2025W1 = existingTerms.find(term => term.code === '2025W1');
      const termId = term2025W1?.id || existingTerms[index % existingTerms.length].id;
      
      return {
        taApplicationId: existingApplications[index % existingApplications.length].id,
        termId: termId,
        studentNumber: appData.studentNumber,
        programLevel: appData.programLevel,
        yearStanding: appData.yearStanding,
        major: appData.major,
        gpa: appData.gpa ? appData.gpa.toString() : null,
        percentage: appData.percentage ? appData.percentage.toString() : null,
        department: appData.department,
        preferredDomains: appData.preferredDomains,
        preferredTerms: appData.preferredTerms,
        preferredCourses: appData.preferredCourses,
        coursePriorities: appData.coursePriorities,
        courseDisplayNames: appData.courseDisplayNames,
        taSummary: appData.taSummary,
        skills: appData.skills,
        qualifications: appData.qualifications,
        relevantCourses: appData.relevantCourses,
        teachingExperience: appData.teachingExperience,
        status: appData.status,
        createdAt: appData.createdAt,
        updatedAt: appData.updatedAt,
        submittedAt: appData.submittedAt,
      };
    });

    const insertedApplicationData = await db.insert(applicationData).values(linkedApplicationData).returning();

    return NextResponse.json({
      message: `Successfully seeded ${insertedApplicationData.length} application data records and fixed ${fixedCount} existing assignments`,
      count: insertedApplicationData.length,
      fixedCount
    });
  } catch (error) {
    console.error('Error seeding application data:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to seed application data' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    checkEnvironment();
    
    const count = await db.select().from(applicationData);
    
    return NextResponse.json({
      count: count.length,
      message: `Found ${count.length} application data records`
    });
  } catch (error) {
    console.error('Error getting application data count:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to get application data count' },
      { status: 500 }
    );
  }
}

export async function DELETE() {
  try {
    checkEnvironment();
    
    await db.delete(applicationData);
    
    return NextResponse.json({
      message: 'Successfully deleted all application data records'
    });
  } catch (error) {
    console.error('Error deleting application data:', error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : 'Failed to delete application data' },
      { status: 500 }
    );
  }
} 