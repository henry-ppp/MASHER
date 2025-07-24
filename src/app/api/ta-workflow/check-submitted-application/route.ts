import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { eq } from "drizzle-orm";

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

    console.log('🔍 Found application data:', appData ? appData.id : 'NO');
    console.log('🔍 Application data status:', appData?.status);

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

    // Check the status from application_data table
    const hasSubmittedApplication = appData.status === 'submitted';
    const hasDraftApplication = appData.status === 'draft';

    console.log('✅ Returning:', {
      hasSubmittedApplication,
      hasDraftApplication,
      applicationId: taApplication.id,
      applicationStatus: appData.status
    });

    return NextResponse.json({ 
      success: true, 
      hasSubmittedApplication,
      hasDraftApplication,
      applicationId: taApplication.id,
      applicationStatus: appData.status
    });
  } catch (error: any) {
    console.error("Check submitted application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 