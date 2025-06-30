import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userId, formData } = await req.json();

    // Check if application already exists
    const existingApplication = await db.query.taApplications.findFirst({
      where: eq(taApplications.applicantId, userId)
    });

    if (existingApplication) {
      // Update existing application
      await db
        .update(taApplications)
        .set({
          coverLetter: JSON.stringify(formData),
          status: 'submitted',
          appliedAt: new Date(),
        })
        .where(eq(taApplications.applicantId, userId));
    } else {
      // Create new application
      await db
        .insert(taApplications)
        .values({
          applicantId: userId,
          coverLetter: JSON.stringify(formData),
          status: 'submitted',
          appliedAt: new Date(),
        })
        .returning();
    }

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Submit application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}