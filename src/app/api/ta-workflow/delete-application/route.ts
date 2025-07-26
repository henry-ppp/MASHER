import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { eq } from "drizzle-orm";

export async function DELETE(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const applicationId = searchParams.get('applicationId');
    const userId = searchParams.get('userId');

    console.log('🗑️ Delete application request:', { applicationId, userId });

    if (!applicationId || !userId) {
      return NextResponse.json({ 
        success: false, 
        error: "Application ID and User ID are required" 
      }, { status: 400 });
    }

    // Verify the application belongs to the user
    const taApplication = await db.query.taApplications.findFirst({
      where: eq(taApplications.id, applicationId)
    });

    if (!taApplication) {
      return NextResponse.json({ 
        success: false, 
        error: "Application not found" 
      }, { status: 404 });
    }

    if (taApplication.applicantId !== userId) {
      return NextResponse.json({ 
        success: false, 
        error: "Unauthorized: Application does not belong to this user" 
      }, { status: 403 });
    }

    // Delete in the correct order to respect foreign key constraints
    // 1. Delete availability blocks
    await db.delete(availabilityBlocks)
      .where(eq(availabilityBlocks.applicationId, applicationId));

    // 2. Delete application data
    await db.delete(applicationData)
      .where(eq(applicationData.taApplicationId, applicationId));

    // 3. Delete the TA application
    await db.delete(taApplications)
      .where(eq(taApplications.id, applicationId));

    console.log('✅ Application deleted successfully:', applicationId);

    return NextResponse.json({
      success: true,
      message: "Application deleted successfully"
    });

  } catch (error: any) {
    console.error("Delete application failed:", error);
    return NextResponse.json({ 
      success: false, 
      error: error.message 
    }, { status: 500 });
  }
} 