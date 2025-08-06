import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { eq, inArray } from "drizzle-orm";

// Map database status to frontend status
function mapDatabaseStatusToFrontend(dbStatus: string | null): 'draft' | 'submitted' | 'reviewed' | 'accepted' | 'rejected' {
  if (!dbStatus) return 'draft';
  
  switch (dbStatus) {
    case 'pending':
      return 'submitted';
    case 'interview':
      return 'reviewed';
    case 'offered':
      return 'accepted';
    case 'rejected':
      return 'rejected';
    case 'withdrawn':
      return 'rejected';
    default:
      return 'draft';
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    console.log('🔍 Checking submitted application for userId:', userId);

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Find the most recent TA application for this user
    const taApplication = await db.query.taApplications.findFirst({
      where: eq(taApplications.applicantId, userId),
      orderBy: (taApplications, { desc }) => [desc(taApplications.appliedAt)]
    });

    console.log('🔍 Found TA application:', taApplication ? taApplication.id : 'NO');

    if (!taApplication) {
      console.log('❌ No TA application found for user');
      return NextResponse.json({ 
        success: true, 
        hasSubmittedApplication: false,
        hasDraftApplication: false,
        applicationId: null
      });
    }

    // Find the application data for this TA application
    const appData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    // Check if there are any submitted applications for this user
    const allUserApplications = await db.query.taApplications.findMany({
      where: eq(taApplications.applicantId, userId)
    });

    const allApplicationData = await db.query.applicationData.findMany({
      where: inArray(applicationData.taApplicationId, allUserApplications.map(app => app.id))
    });

    const anySubmittedApplication = allUserApplications.some(app => 
      mapDatabaseStatusToFrontend(app.status) === 'submitted' || 
      mapDatabaseStatusToFrontend(app.status) === 'reviewed' || 
      mapDatabaseStatusToFrontend(app.status) === 'accepted'
    );

    console.log('🔍 Found application data:', appData ? appData.id : 'NO');
    console.log('🔍 TA Application status:', taApplication?.status);
    console.log('🔍 Any submitted application found:', anySubmittedApplication ? 'YES' : 'NO');
    console.log('🔍 All TA applications:', allUserApplications.map(app => ({ id: app.id, status: app.status })));
    console.log('🔍 Most recent application status:', mapDatabaseStatusToFrontend(taApplication?.status));

    if (!appData) {
      // TA application exists but no application data - this is an orphaned/invalid application
      console.log('⚠️ TA application exists but no application data - treating as no application');
      return NextResponse.json({ 
        success: true, 
        hasSubmittedApplication: false,
        hasDraftApplication: false,
        applicationId: null
      });
    }

    // Check the status from ta_applications table
    const mappedStatus = mapDatabaseStatusToFrontend(taApplication.status);
    const hasSubmittedApplication = anySubmittedApplication; // True if ANY application is submitted
    const hasDraftApplication = mappedStatus === 'draft';

    console.log('✅ Returning:', {
      hasSubmittedApplication,
      hasDraftApplication,
      applicationId: taApplication.id,
      applicationStatus: mappedStatus
    });

    return NextResponse.json({ 
      success: true, 
      hasSubmittedApplication,
      hasDraftApplication,
      applicationId: taApplication.id,
      applicationStatus: mappedStatus
    });
  } catch (error: any) {
    console.error("Check submitted application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 