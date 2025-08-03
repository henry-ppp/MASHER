import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { eq, and } from "drizzle-orm";
import { finalExamUnavailability } from "@/db/schema/finalExamAvailability";
import { taAllocations, taRequests } from "@/db/schema/taFlow";
import { courseOfferings } from "@/db/schema/academic";

export async function POST(request: Request) {
  try {
    const { userId, termId, taApplicationId, unavailabilitySlots } = await request.json();

    if (!userId || !termId || !taApplicationId || !unavailabilitySlots) {
      return NextResponse.json({ 
        error: "Missing required fields" 
      }, { status: 400 });
    }

    // Get the first accepted allocation for this application and term
    const allocation = await db
      .select({
        allocationId: taAllocations.id,
      })
      .from(taAllocations)
      .innerJoin(taRequests, eq(taAllocations.requestId, taRequests.id))
      .innerJoin(courseOfferings, eq(taRequests.offeringId, courseOfferings.id))
      .where(and(
        eq(taAllocations.applicationId, taApplicationId),
        eq(courseOfferings.termId, termId),
        eq(taAllocations.status, 'accepted')
      ))
      .limit(1);

    if (allocation.length === 0) {
      return NextResponse.json({ 
        error: "No accepted allocation found for this application and term" 
      }, { status: 400 });
    }

    const taAllocationId = allocation[0].allocationId;

    // Delete existing unavailability for this user and term
    await db
      .delete(finalExamUnavailability)
      .where(and(
        eq(finalExamUnavailability.userId, userId),
        eq(finalExamUnavailability.termId, termId)
      ));

    // Insert new unavailability slots
    const slotsToInsert = unavailabilitySlots.map((slot: any) => ({
      userId,
      termId,
      taApplicationId,
      taAllocationId,
      start: new Date(slot.start), // Convert to Date object
      end: new Date(slot.end), // Convert to Date object
      reason: slot.reason || null,
      isConfirmed: true
    }));

    if (slotsToInsert.length > 0) {
      await db.insert(finalExamUnavailability).values(slotsToInsert);
    }

    return NextResponse.json({ 
      success: true,
      message: "Unavailability saved successfully",
      slotsCount: slotsToInsert.length
    });

  } catch (error: any) {
    console.error("Save unavailability failed:", error);
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
}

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

    const unavailabilitySlots = await db.query.finalExamUnavailability.findMany({
      where: and(
        eq(finalExamUnavailability.userId, userId),
        eq(finalExamUnavailability.termId, termId)
      ),
      orderBy: [
        finalExamUnavailability.start
      ]
    });

    return NextResponse.json({
      success: true,
      unavailabilitySlots: unavailabilitySlots.map(slot => ({
        id: slot.id,
        start: slot.start,
        end: slot.end,
        reason: slot.reason,
        isConfirmed: slot.isConfirmed,
        createdAt: slot.createdAt
      }))
    });

  } catch (error: any) {
    console.error("Get unavailability failed:", error);
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
} 