import { NextResponse } from "next/server";
import { db, schema } from "@/db";
import { eq, inArray, count, sql } from "drizzle-orm";
import { verifyToken } from "@/lib/auth/jwt";
import type { TokenPayload } from "@/lib/auth/jwt";
import { NextRequest } from "next/server";

// Helper to get the current term code (hardcoded for demo)
const CURRENT_TERM_CODE = '2024W1';

export async function GET(req: NextRequest) {
    try {
        const authHeader = req.headers.get("authorization");

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
        }

        const token = authHeader.split(" ")[1];
        const decoded = verifyToken(token) as TokenPayload;
        const userId = decoded.id;
        
        console.log("Decoded User ID:", userId);

        // Get the current term
        const [term] = await db.select().from(schema.terms).where(eq(schema.terms.code, CURRENT_TERM_CODE));
        if (!term) {
            return NextResponse.json({
                totalTAsAssigned: 0,
                avgAssignPerStudent: '0',
                unassignedCourses: 0,
                studentsWithHeavyWorkloads: 0,
            });
        }

        // Get all offerings for the term
        const offerings = await db.select().from(schema.courseOfferings).where(eq(schema.courseOfferings.termId, term.id));
        const offeringIds = offerings.map(o => o.id);

        // Get all TA requests for these offerings
        const requests = await db.select().from(schema.taRequests).where(inArray(schema.taRequests.offeringId, offeringIds));
        const requestIds = requests.map(r => r.id);

        // Get all applications for these requests
        const applications = await db.select().from(schema.taApplications).where(inArray(schema.taApplications.requestId, requestIds));
        const appIds = applications.map(a => a.id);
        
        // Get all allocations for these applications
        const allocations = await db.select().from(schema.taAllocations).where(inArray(schema.taAllocations.applicationId, appIds));

        // --- 1. Total TAs Assigned ---
        // Only consider allocations with status = 'accepted'
        const assignedAllocations = allocations.filter(a => a.status === 'accepted');
        const assignedAppIds = assignedAllocations.map(a => a.applicationId);
        const assignedApps = applications.filter(a => assignedAppIds.includes(a.id));
        const uniqueTAs = new Set(assignedApps.map(a => a.applicantId));
        const totalTAsAssigned = uniqueTAs.size;

        // --- 2. Sections per TA ---
        // Numerator: total assigned allocations
        // Denominator: unique TAs assigned
        const sectionsPerTA = totalTAsAssigned > 0 ? (assignedAllocations.length / totalTAsAssigned).toFixed(2) : '0';

        // --- 3. Unassigned Courses ---
        // Offerings with zero assigned allocations
        // For each offering, check if there is any allocation (via joins) with status = 'assigned'
        const offeringIdToHasAssigned = new Map();
        for (const offering of offerings) {
            // Find requests for this offering
            const offeringRequests = requests.filter(r => r.offeringId === offering.id);
            const offeringRequestIds = offeringRequests.map(r => r.id);
            // Find applications for these requests
            const offeringApplications = applications.filter(a => offeringRequestIds.includes(a.requestId));
            const offeringAppIds = offeringApplications.map(a => a.id);
            // Find assigned allocations for these applications
            const hasAssigned = assignedAllocations.some(a => offeringAppIds.includes(a.applicationId));
            offeringIdToHasAssigned.set(offering.id, hasAssigned);
        }
        const unassignedCourses = Array.from(offeringIdToHasAssigned.values()).filter(v => !v).length;

        // --- 4. Students with Heavy Workload ---
        // For each TA (applicantId):
        // - Assigned weekly hours: sum assignedHours from assignedAllocations
        // - Distinct courses/sections: count distinct offeringId (via joins)
        // - Assigned sections: count of assignedAllocations
        // - Average TA assignment count: average number of sections assigned per TA
        // Mark as heavy if TA meets at least 2 of 3 criteria
        const taStats: Record<string, { hours: number; offerings: Set<string>; sections: number }> = {};
        // Build mapping from applicationId to application
        const appIdToApp = new Map(applications.map(a => [a.id, a]));
        // Build mapping from applicationId to request
        const appIdToRequest = new Map();
        for (const app of applications) {
            appIdToRequest.set(app.id, requests.find(r => r.id === app.requestId));
        }
        for (const alloc of assignedAllocations) {
            const app = appIdToApp.get(alloc.applicationId);
            if (!app) continue;
            const applicantId = app.applicantId;
            if (!taStats[applicantId]) {
                taStats[applicantId] = { hours: 0, offerings: new Set(), sections: 0 };
            }
            taStats[applicantId].hours += alloc.assignedHours;
            // Find offeringId via request
            const req = appIdToRequest.get(alloc.applicationId);
            if (req) taStats[applicantId].offerings.add(req.offeringId);
            taStats[applicantId].sections += 1;
        }
        // Average TA assignment count
        const allSectionCounts = Object.values(taStats).map(stat => stat.sections);
        const avgSectionCount = allSectionCounts.length > 0 ? allSectionCounts.reduce((a, b) => a + b, 0) / allSectionCounts.length : 0;
        // Count TAs meeting at least 2 of 3 criteria
        let studentsWithHeavyWorkloads = 0;
        for (const stat of Object.values(taStats)) {
            let criteriaMet = 0;
            if (stat.hours > 12) criteriaMet++;
            if (stat.offerings.size >= 3) criteriaMet++;
            if (stat.sections > 1.5 * avgSectionCount) criteriaMet++;
            if (criteriaMet >= 2) studentsWithHeavyWorkloads++;
        }

        return NextResponse.json({
            totalTAsAssigned,
            sectionsPerTA,
            unassignedCourses,
            studentsWithHeavyWorkloads,
        });
    } catch (error) {
        console.error("Error fetching TA scheduler summary:", error);
        return NextResponse.json(
            { error: "Failed to fetch TA scheduler summary" },
            { status: 500 }
        );
    }
} 