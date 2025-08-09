import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { availabilityBlocks } from "@/db/schema/availability";
import { documents } from "@/db/schema/documents";
import { eq } from "drizzle-orm";
import { unlink } from "fs/promises";
import path from "path";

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
    // 1. Delete documents and their files
    const applicationDocuments = await db.query.documents.findMany({
      where: eq(documents.entityId, applicationId)
    });
    
    // Delete document files from filesystem
    for (const doc of applicationDocuments) {
      try {
        const filePath = path.join(process.cwd(), doc.storageUrl);
        await unlink(filePath);
        console.log('🗑️ Deleted document file:', filePath);
      } catch (error) {
        console.warn('⚠️ Could not delete document file:', doc.storageUrl, error);
        // Continue with deletion even if file doesn't exist
      }
    }
    
    // Delete document records from database
    await db.delete(documents)
      .where(eq(documents.entityId, applicationId));

    // 2. Delete availability blocks
    await db.delete(availabilityBlocks)
      .where(eq(availabilityBlocks.applicationId, applicationId));

    // 3. Delete application data
    await db.delete(applicationData)
      .where(eq(applicationData.taApplicationId, applicationId));

    // 4. Delete the TA application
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