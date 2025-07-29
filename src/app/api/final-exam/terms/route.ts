import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { eq, and, gte } from "drizzle-orm";
import { terms } from "@/db/schema/academic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ 
        error: "userId is required" 
      }, { status: 400 });
    }

    // Get current and future terms that have final exam periods
    // For now, we'll get all terms, but you could add logic to filter by exam periods
    const availableTerms = await db.query.terms.findMany({
      where: gte(terms.endDate, new Date()), // Only current and future terms
      orderBy: terms.startDate
    });

    return NextResponse.json({
      success: true,
      terms: availableTerms.map(term => ({
        id: term.id,
        name: term.name,
        code: term.code,
        startDate: term.startDate,
        endDate: term.endDate,
        // Add exam period info - you could extend this based on your business logic
        examPeriodStart: new Date(term.endDate.getTime() - 14 * 24 * 60 * 60 * 1000), // 2 weeks before term end
        examPeriodEnd: term.endDate
      }))
    });

  } catch (error: any) {
    console.error("Get terms failed:", error);
    return NextResponse.json({ 
      error: error.message 
    }, { status: 500 });
  }
} 