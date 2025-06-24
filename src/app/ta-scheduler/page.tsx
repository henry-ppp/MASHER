'use client';
import Header from '@/components/scheduler/Header';
import StatCard from '@/components/scheduler/StatCard';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { useState, useEffect } from 'react';

interface CourseData {
  course: string;
  instructor: string;
  tas: string;
  heavyLoad: string;
  weeklyHours: number;
  assignmentsPerTA: number;
  courseStatus: string;
  offeringId: string;
}

interface TermSummary {
  totalTAs: number;
  avgAssign: string;
  unassigned: number;
  heavy: number;
}

export default function TASchedulerPage() {
  const [summary, setSummary] = useState<TermSummary>({ totalTAs: 0, avgAssign: '0', unassigned: 0, heavy: 0 });
  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [filteredData, setFilteredData] = useState<CourseData[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/ta-scheduler/data');
        const data = await response.json();
        setSummary(data.summary);
        setCourseData(data.courseData);
        setFilteredData(data.courseData);
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen bg-gray-50 text-gray-800">
        <AnalyticsSidebar />
        <div className="flex-1 flex flex-col">
          <Header />
          <main className="p-8">
            <div className="flex items-center justify-center h-64">
              <div className="text-lg">Loading...</div>
            </div>
          </main>
        </div>
      </div>
    );
  }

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

          <SchedulerFilters 
            courseData={courseData} 
            onFilterChange={setFilteredData}
          />
          <SchedulerTable courseData={filteredData} />
        </main>
      </div>
    </div>
  );
} 