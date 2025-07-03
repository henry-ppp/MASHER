import Header from '@/components/Header';
import StatCard from '@/components/scheduler/StatCard';
import SchedulerFilters from '@/components/scheduler/static/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/static/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { headers } from 'next/headers';

// Fetch stats from the backend API (database-powered)
async function getTASchedulerStats() {
  const headersList = headers();
  const host = headersList.get('host');
  const protocol = headersList.get('x-forwarded-proto') || 'http';
  const url = `${protocol}://${host}/api/ta-scheduler/data`;
  const res = await fetch(url, { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch TA Scheduler stats');
  const data = await res.json();
  return {
    totalTAsAssigned: data.summary.totalTAs,
    avgAssignPerStudent: data.summary.avgAssign,
    unassignedCourses: data.summary.unassigned,
    studentsWithHeavyWorkloads: data.summary.heavy,
  };
}

export default async function TASchedulerPage() {
  const stats = await getTASchedulerStats();
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Term Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total TAs Assigned" value={stats.totalTAsAssigned.toString()} />
              <StatCard title="Avg. Assign-per Student" value={stats.avgAssignPerStudent.toString()} />
              <StatCard title="Unassigned Courses" value={stats.unassignedCourses.toString()} />
              <StatCard title="Students w. Hevvy Workloads" value={stats.studentsWithHeavyWorkloads.toString()} />
            </div>
          </section>

          <SchedulerFilters />
          <SchedulerTable />
        </main>
      </div>
    </div>
  );
}