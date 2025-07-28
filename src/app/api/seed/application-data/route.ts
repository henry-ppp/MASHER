import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { applicationData, taApplications, terms } from '@/db/schema';
import { testApplicationData } from '@/lib/seed-data';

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

    // Clear existing application data
    await db.delete(applicationData);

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
      message: `Successfully seeded ${insertedApplicationData.length} application data records`,
      count: insertedApplicationData.length,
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