import Header from '@/components/scheduler/Header';
import StatCard from '@/components/scheduler/StatCard';
import SchedulerFilters from '@/components/scheduler/static/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/static/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';

export default function TASchedulerPage() {
  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-4">Term Summary</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Total TAs Assigned" value="78" />
              <StatCard title="Avg. Assign-per Student" value="2.3" />
              <StatCard title="Unassigned Courses" value="4" />
              <StatCard title="Students w. Hevvy Workloads" value="6" />
            </div>
          </section>

          <SchedulerFilters />
          <SchedulerTable />
        </main>
      </div>
    </div>
  );
} 