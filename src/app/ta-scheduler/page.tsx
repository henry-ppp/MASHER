import Header from '@/components/scheduler/ta-assigning/Header';
import StatCard from '@/components/scheduler/StatCard';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { db, schema } from '@/db';
import { eq, inArray } from 'drizzle-orm';

// Helper to get the current term code (hardcoded for demo)
const CURRENT_TERM_CODE = '2024W1';

async function getTermSummary() {
  // Get the current term
  const [term] = await db.select().from(schema.terms).where(eq(schema.terms.code, CURRENT_TERM_CODE));
  if (!term) return { totalTAs: 0, avgAssign: 0, unassigned: 0, heavy: 0 };

  // Get all offerings for the term
  const offerings = await db.select().from(schema.courseOfferings).where(eq(schema.courseOfferings.termId, term.id));
  const offeringIds = offerings.map(o => o.id);

  // Get all TA requests for these offerings
  const requests = await db.select().from(schema.taRequests).where(inArray(schema.taRequests.offeringId, offeringIds));
  const requestIds = requests.map(r => r.id);

  // Get all applications and allocations for these requests
  const applications = await db.select().from(schema.taApplications).where(inArray(schema.taApplications.requestId, requestIds));
  const appIds = applications.map(a => a.id);
  const allocations = await db.select().from(schema.taAllocations).where(inArray(schema.taAllocations.applicationId, appIds));

  // Total TAs assigned (unique applicantIds in allocations)
  const assignedAppIds = allocations.map(a => a.applicationId);
  const assignedApps = applications.filter(a => assignedAppIds.includes(a.id));
  const uniqueTAs = new Set(assignedApps.map(a => a.applicantId));
  const totalTAs = uniqueTAs.size;

  // Avg. Assign-per Student (total assignments / unique TAs)
  const avgAssign = totalTAs > 0 ? (allocations.length / totalTAs).toFixed(1) : '0';

  // Unassigned Courses (offerings with no allocations)
  const assignedOfferingIds = requests
    .filter(r => allocations.some(a => applications.find(app => app.id === a.applicationId)?.requestId === r.id))
    .map(r => r.offeringId);
  const unassigned = offerings.length - new Set(assignedOfferingIds).size;

  // Students w. Hevvy Workloads (TAs with > 1 assignment)
  const taAssignmentCounts: Record<string, number> = {};
  assignedApps.forEach(a => {
    taAssignmentCounts[a.applicantId] = (taAssignmentCounts[a.applicantId] || 0) + 1;
  });
  const heavy = Object.values(taAssignmentCounts).filter(count => count > 1).length;

  return {
    totalTAs,
    avgAssign,
    unassigned,
    heavy,
  };
}

export default async function TASchedulerPage() {
  const summary = await getTermSummary();
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Term Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total TAs Assigned" value={String(summary.totalTAs)} />
              <StatCard title="Avg. Assign-per Student" value={String(summary.avgAssign)} />
              <StatCard title="Unassigned Courses" value={String(summary.unassigned)} />
              <StatCard title="Students w. Hevvy Workloads" value={String(summary.heavy)} />
            </div>
          </section>

          <SchedulerFilters />
          <SchedulerTable />
        </main>
      </div>
    </div>
  );
} 