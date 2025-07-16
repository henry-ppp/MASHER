import Header from '@/components/Header';
import TASchedulerSummaryCards from '@/components/scheduler/TASchedulerSummaryCards';
import SchedulerFilters from '@/components/scheduler/static/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/static/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';

export default function TASchedulerClientPage() {
    return (
        <div className="flex min-h-screen bg-gray-50 text-gray-800">
            <AnalyticsSidebar />
            <div className="flex-1 flex flex-col">
                <Header />
                <main className="p-8">
                    <section className="mb-6">
                        <h2 className="text-xl font-semibold mb-4">Term Summary</h2>
                        <TASchedulerSummaryCards />
                    </section>

                    <SchedulerFilters />
                    <SchedulerTable />
                </main>
            </div>
        </div>
    );
} 