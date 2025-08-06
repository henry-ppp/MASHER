import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { eq, and } from "drizzle-orm";
import { finalExamUnavailability } from "@/db/schema/finalExamAvailability";
import { taApplications, taAllocations, taRequests } from "@/db/schema/taFlow";
import { terms, courseOfferings } from "@/db/schema/academic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const termId = searchParams.get('termId');

    if (!userId || !termId) {
      return NextResponse.json({ 
        error: "userId and termId are required" 
      }, { status: 400 });
    }

    // Get the term
    const term = await db.query.terms.findFirst({
      where: eq(terms.id, termId)
    });

    if (!term) {
      return NextResponse.json({ 
        error: "Term not found" 
      }, { status: 404 });
    }

    // Check if user has TA application for this term
    // We need to join through taAllocations and taRequests to get the term
    const taApplication = await db
      .select({
        applicationId: taApplications.id,
        applicationStatus: taApplications.status,
        applicantId: taApplications.applicantId,
      })
      .from(taApplications)
      .innerJoin(taAllocations, eq(taApplications.id, taAllocations.applicationId))
      .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
      .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
      .where(and(
        eq(taApplications.applicantId, userId),
        eq(taApplications.status, 'pending'), // Only pending applications
        eq(courseOfferings.termId, termId) // For this specific term
      ))
      .limit(1);

    if (taApplication.length === 0) {
      return NextResponse.json({
        eligible: false,
        reason: "No pending TA application found for this term"
      });
    }

    const application = taApplication[0];

    // Check if user has any TA allocations for this term
    const allocations = await db
      .select({
        allocationId: taAllocations.id,
        allocationStatus: taAllocations.status,
        requestId: taAllocations.requestId,
        offeringId: taRequests.offeringId,
      })
      .from(taAllocations)
      .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
      .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
      .where(and(
        eq(taAllocations.applicationId, application.applicationId),
        eq(courseOfferings.termId, termId),
        eq(taAllocations.status, 'accepted') // Only accepted allocations
      ));

    if (allocations.length === 0) {
      return NextResponse.json({
        eligible: false,
        reason: "No accepted TA allocations found for this term"
      });
    }

    // Check if user has already submitted unavailability for this term
    const existingUnavailability = await db.query.finalExamUnavailability.findFirst({
      where: and(
        eq(finalExamUnavailability.userId, userId),
        eq(finalExamUnavailability.termId, termId)
      )
    });

    return NextResponse.json({
      eligible: true,
      term: {
        id: term.id,
        name: term.name,
        code: term.code,
        startDate: term.startDate,
        endDate: term.endDate
      },
      application: {
        id: application.applicationId,
        status: application.applicationStatus
      },
      allocations: allocations.map(a => ({
        id: a.allocationId,
        status: a.allocationStatus,
        requestId: a.requestId,
        offeringId: a.offeringId
      })),
      hasExistingUnavailability: !!existingUnavailability,
      existingUnavailabilityId: existingUnavailability?.id || null
    });

  } catch (error: any) {
    console.error("Check eligibility failed:", error);
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
} 