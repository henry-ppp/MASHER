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

        // Get term code from query string, now optional
        const url = new URL(req.url);
        const termCode = url.searchParams.get('term');
        console.log("Summary API called with termCode:", termCode);

        // Get the selected term if provided
        let offerings;
        if (termCode) {
            // Get the term object
            const [term] = await db.select().from(schema.terms).where(eq(schema.terms.code, termCode));
            if (!term) {
                return NextResponse.json({
                    totalTAsAssigned: 0,
                    avgAssignPerStudent: '0',
                    unassignedCourses: 0,
                    studentsWithHeavyWorkloads: 0,
                });
            }
            // Only offerings for the selected term
            offerings = await db.select().from(schema.courseOfferings).where(eq(schema.courseOfferings.termId, term.id));
        } else {
            // All offerings
            offerings = await db.select().from(schema.courseOfferings);
        }
        const offeringIds = offerings.map(o => o.id);
        console.log(`Found ${offerings.length} total offerings${termCode ? ` for term ${termCode}` : ' across all terms'}`);

        // Get all TA requests for these offerings
        const requests = await db.select().from(schema.taRequests).where(inArray(schema.taRequests.offeringId, offeringIds));
        const requestIds = requests.map(r => r.id);
        console.log(`Found ${requests.length} total TA requests across all terms`);

        // Get all applications and allocations for these requests
        const allocations = await db.select().from(schema.taAllocations).where(inArray(schema.taAllocations.requestId, requestIds));
        const appIds = allocations.map(a => a.applicationId);
        
        // Get all applications for these allocations
        const applications = await db.select().from(schema.taApplications).where(inArray(schema.taApplications.id, appIds));

        // --- 1. Total TAs Assigned ---
        // Only consider allocations with status = 'accepted'
        const assignedAllocations = allocations.filter(a => a.status === 'accepted');
        const assignedAppIds = assignedAllocations.map(a => a.applicationId);
        const assignedApps = applications.filter(a => assignedAppIds.includes(a.id));
        const uniqueTAs = new Set(assignedApps.map(a => a.applicantId));
        const totalTAsAssigned = uniqueTAs.size;
        console.log(`Total TAs assigned across all terms: ${totalTAsAssigned}`);

        // --- 2. Sections per TA ---
        // Numerator: total assigned allocations
        // Denominator: unique TAs assigned
        const sectionsPerTA = totalTAsAssigned > 0 ? (assignedAllocations.length / totalTAsAssigned).toFixed(2) : '0';

        // Parse filters from query string
        const statusFilters = {
            assigned: url.searchParams.get('status_assigned') === 'true',
            partiallyAssigned: url.searchParams.get('status_partiallyAssigned') === 'true',
            unassigned: url.searchParams.get('status_unassigned') === 'true',
            instructorNotAssigned: url.searchParams.get('status_instructorNotAssigned') === 'true',
            pendingTARequest: url.searchParams.get('status_pendingTARequest') === 'true',
            conflicts: url.searchParams.get('status_conflicts') === 'true',
        };
        const filterConflict = url.searchParams.get('conflict') === 'true';

        // --- 3. Unassigned Courses ---
        // Use the same logic as the table to determine course status
        let unassignedCourses = 0;
        for (const offering of offerings) {
            // Find instructor for this offering
            const instructor = await db.select().from(schema.instructors).where(eq(schema.instructors.courseOfferingId, offering.id)).limit(1);
            const instructorAssigned = instructor.length > 0;
            
            // Find TA requests for this offering
            const offeringRequests = requests.filter(r => r.offeringId === offering.id);
            const hasTARequest = offeringRequests.length > 0;
            
            // Calculate TA assignment totals for this offering
            let totalTasRequested = 0;
            let totalTasAssigned = 0;
            
            for (const request of offeringRequests) {
                totalTasRequested += request.numberOfTAs || 0;
                
                // Find accepted allocations for this request
                const requestAllocations = allocations.filter(a => a.requestId === request.id && a.status === 'accepted');
                totalTasAssigned += requestAllocations.length;
            }
            
            // Determine course status using the same logic as the table
            let courseStatus = 'Unassigned';
            
            if (!instructorAssigned) {
                courseStatus = 'Instructor not assigned';
            } else if (!hasTARequest) {
                courseStatus = 'Pending TA request';
            } else if (totalTasAssigned > totalTasRequested && totalTasRequested > 0) {
                courseStatus = 'Over Assigned';
            } else if (totalTasAssigned >= totalTasRequested && totalTasRequested > 0) {
                courseStatus = 'Assigned';
            } else if (totalTasAssigned > 0) {
                courseStatus = 'Partially Assigned';
            } else {
                courseStatus = 'Unassigned';
            }
            
            // Check for conflicts
            const hasConflict = allocations.some(a => 
                offeringRequests.some(r => r.id === a.requestId) && a.status === 'declined'
            );
            if (hasConflict) {
                courseStatus = 'Conflicts';
            }
            
            // Count as unassigned if status is NOT "Assigned" or "Over Assigned"
            const isAssigned = courseStatus === 'Assigned' || courseStatus === 'Over Assigned';
            
            // Check if this course should be included based on filters
            let include = true; // Default to include if no filters are applied
            
            // If any status filters are active, check if this course matches
            const hasActiveFilters = statusFilters.unassigned || statusFilters.assigned || 
                                   statusFilters.partiallyAssigned || statusFilters.instructorNotAssigned ||
                                   statusFilters.pendingTARequest || statusFilters.conflicts;
            
            if (hasActiveFilters) {
                include = false; // Start with false and set to true if it matches any filter
                
                if (statusFilters.unassigned && courseStatus === 'Unassigned') include = true;
                if (statusFilters.assigned && courseStatus === 'Assigned') include = true;
                if (statusFilters.partiallyAssigned && courseStatus === 'Partially Assigned') include = true;
                if (statusFilters.instructorNotAssigned && courseStatus === 'Instructor not assigned') include = true;
                if (statusFilters.pendingTARequest && courseStatus === 'Pending TA request') include = true;
                if (statusFilters.conflicts && courseStatus === 'Conflicts') include = true;
            }
            
            // Apply conflict filter if specified
            if (filterConflict && !hasConflict) {
                include = false;
            }
            
            // Count as unassigned if included and not assigned
            if (include && !isAssigned) {
                unassignedCourses++;
            }
        }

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
        // Build mapping from applicationId to request via allocations
        const appIdToRequest = new Map();
        for (const app of applications) {
            const allocation = allocations.find(a => a.applicationId === app.id);
            if (allocation) {
                appIdToRequest.set(app.id, requests.find(r => r.id === allocation.requestId));
            }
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