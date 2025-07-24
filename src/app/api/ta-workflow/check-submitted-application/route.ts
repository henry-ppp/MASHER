import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { eq } from "drizzle-orm";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Find the TA application for this user
    const taApplication = await db.query.taApplications.findFirst({
      where: eq(taApplications.applicantId, userId)
    });

    if (!taApplication) {
      return NextResponse.json({ 
        success: true, 
        hasSubmittedApplication: false 
      });
    }

    // Check if there's application data with submitted status
    const appData = await db.query.applicationData.findFirst({
      where: eq(applicationData.taApplicationId, taApplication.id)
    });

    const hasSubmittedApplication = appData?.status === 'submitted';

    return NextResponse.json({ 
      success: true, 
      hasSubmittedApplication,
      applicationId: taApplication.id,
      status: appData?.status || 'draft'
    });
  } catch (error: any) {
    console.error("Check submitted application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 