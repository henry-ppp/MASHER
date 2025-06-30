import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { taApplications } from "@/db/schema/taFlow";
import { eq } from "drizzle-orm";

export async function POST(req: Request) {
  try {
    const { userId } = await req.json();

    const application = await db.query.taApplications.findFirst({
      where: eq(taApplications.applicantId, userId)
    });

    if (application && application.coverLetter) {
      const formData = JSON.parse(application.coverLetter);
      return NextResponse.json({
        success: true,
        formData,
        applicationId: application.id,
        status: application.status,
        submittedAt: application.appliedAt
      });
    } else {
      return NextResponse.json({ success: true, formData: null });
    }
  } catch (error: any) {
    console.error("Load application failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}