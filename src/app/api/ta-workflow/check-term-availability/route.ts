import { NextResponse } from "next/server";
import { db } from "@/db/index";
import { terms } from "@/db/schema/academic";
import { taApplications } from "@/db/schema/taFlow";
import { applicationData } from "@/db/schema/applicationData";
import { eq, and, gte, lte } from "drizzle-orm";
import { isAfter, startOfDay } from "date-fns";

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const userId = searchParams.get('userId');

    if (!userId) {
      return NextResponse.json({ success: false, error: "User ID is required" }, { status: 400 });
    }

    // Get all terms from the database
    const allTerms = await db.select().from(terms);
    
    // Force UTC timezone for consistent behavior
    process.env.TZ = 'UTC';
    
    // Get current date (server time, not affected by client's local time)
    const now = new Date();
    
    // Log server timezone info for debugging
    console.log('🔍 Server time info:', {
      serverTime: now.toISOString(),
      serverTimezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      serverTimeString: now.toString(),
      serverUTCOffset: now.getTimezoneOffset()
    });
    
    // Filter terms: only check terms that haven't started yet (same logic as /api/terms/available)
    const relevantTerms = allTerms.filter(term => {
      return isAfter(term.startDate, now);
    });
    
    // Sort by start date (earliest first) and limit to next 4 terms (same as /api/terms/available)
    const sortedTerms = relevantTerms.sort((a, b) => a.startDate.getTime() - b.startDate.getTime());
    const termsToCheck = sortedTerms.slice(0, 4);

    // Get user's submitted applications
    const userApplications = await db
      .select({
        id: taApplications.id,
        status: taApplications.status,
        appliedAt: taApplications.appliedAt,
      })
      .from(taApplications)
      .where(eq(taApplications.applicantId, userId));

    // Get application data to see which terms user has applied for
    let applicationDataList = [];
    if (userApplications.length > 0) {
      const applicationIds = userApplications.map(app => app.id);
      
      // Get ALL application data for this user's applications
      for (const appId of applicationIds) {
        const appData = await db
          .select({
            taApplicationId: applicationData.taApplicationId,
            termId: applicationData.termId,
            status: applicationData.status,
          })
          .from(applicationData)
          .where(eq(applicationData.taApplicationId, appId));
        
        applicationDataList.push(...appData);
      }
    }

    const availableTerms = [];
    const unavailableTerms = [];

    for (const term of termsToCheck) {
      const isDeadlinePassed = term.applicationDeadline && isAfter(now, term.applicationDeadline);
      
      // Check if user has submitted an application for this term using termId
      const hasAppliedForTerm = applicationDataList.some(appData => 
        appData.status === 'submitted' && 
        appData.termId === term.id
      );

      if (isDeadlinePassed) {
        unavailableTerms.push({
          ...term,
          reason: 'deadline_passed',
          deadline: term.applicationDeadline
        });
      } else if (hasAppliedForTerm) {
        unavailableTerms.push({
          ...term,
          reason: 'already_applied',
          deadline: term.applicationDeadline
        });
      } else {
        availableTerms.push({
          ...term,
          deadline: term.applicationDeadline
        });
      }
    }

    // User can apply if there are any available terms they haven't applied for
    const canApplyForAnyTerm = availableTerms.length > 0;

    console.log('🔍 Term availability check:', {
      userId,
      totalTerms: allTerms.length,
      termsToCheck: termsToCheck.length,
      userApplications: userApplications.length,
      applicationDataList: applicationDataList.length,
      availableTerms: availableTerms.length,
      unavailableTerms: unavailableTerms.length,
      canApplyForAnyTerm
    });
    
    console.log('🔍 Terms to check (next 4 upcoming):', termsToCheck.map(t => ({ id: t.id, code: t.code, name: t.name, deadline: t.applicationDeadline })));
    console.log('🔍 User applications:', userApplications.map(app => ({ id: app.id, status: app.status })));
    console.log('🔍 Application data:', applicationDataList.map(app => ({ 
      id: app.taApplicationId, 
      status: app.status, 
      termId: app.termId 
    })));
    console.log('🔍 Available terms:', availableTerms.map(t => ({ id: t.id, code: t.code })));
    console.log('🔍 Unavailable terms:', unavailableTerms.map(t => ({ id: t.id, code: t.code, reason: t.reason })));

    return NextResponse.json({
      success: true,
      canApplyForAnyTerm,
      availableTerms,
      unavailableTerms,
      totalTerms: allTerms.length,
      availableCount: availableTerms.length,
      unavailableCount: unavailableTerms.length
    });

  } catch (error: any) {
    console.error("Check term availability failed:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
} 