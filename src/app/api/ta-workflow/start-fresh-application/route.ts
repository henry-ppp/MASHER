import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { terms } from "@/db/schema/academic";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    // Force UTC timezone for consistent behavior
    process.env.TZ = 'UTC';
    
    const { userId } = await req.json();

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Create a new TA application (this will be a fresh application)
    const now = new Date();
    console.log('🔍 Start fresh application - server time:', {
      serverTime: now.toISOString(),
      serverTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      serverTimeString: now.toString()
    });
    
    const [newApplication] = await db
      .insert(taApplications)
      .values({
        applicantId: userId,
        status: 'pending',
        appliedAt: now,
      })
      .returning();

    // Get a default term for the application data (will be overridden when user selects preferred term)
    const defaultTerm = await db.query.terms.findFirst();
    const termId = defaultTerm?.id;

    if (!termId) {
      return NextResponse.json({ success: false, error: "No terms available" }, { status: 400 });
    }

    // Create initial application data record
    await db
      .insert(applicationData)
      .values({
        taApplicationId: newApplication.id as string,
        termId: termId as string,
        studentNumber: '',
        programLevel: '',
        yearStanding: '',
        major: '',
        gpa: null,
        percentage: null,
        department: '',
        preferredDomains: [],
        preferredTerms: [],
        preferredCourses: [],
        coursePriorities: [],
        courseDisplayNames: [],
        taSummary: '',
        skills: [],
        qualifications: [],
        relevantCourses: [],
        teachingExperience: '',
        status: 'draft',
      });

    return NextResponse.json({ 
      success: true, 
      applicationId: newApplication.id,
      message: "Fresh application started successfully"
    });

  } catch (error: any) {
    console.error("Start fresh application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 