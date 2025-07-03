"use client";
import Header from '@/components/Header';
import StatCard from '@/components/scheduler/StatCard';
import SchedulerFilters from '@/components/scheduler/static/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/static/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { useState, useMemo } from 'react';
import { mockCourseData } from '@/components/scheduler/static/mockCourseData';

export default function TASchedulerPage() {
  const [filters, setFilters] = useState({
    course: '',
    instructor: '',
    term: '',
    heavyLoad: false,
    conflict: false,
    status: {
      assigned: true,
      unassigned: true,
      conflicts: true,
    }
  });

  // Filtering logic (same as before, but in the page)
  const filteredData = useMemo(() => {
    return mockCourseData.filter(course => {
      if (filters.course && course.course !== filters.course) return false;
      if (filters.instructor && course.instructor !== filters.instructor) return false;
      if (filters.term && course.term !== filters.term) return false;
      if (filters.heavyLoad && course.heavyLoad !== 'Yes') return false;
      if (filters.conflict && course.conflict !== 'Yes') return false;
      const status = course.courseStatus.toLowerCase();
      if (!filters.status.assigned && status.includes('assigned')) return false;
      if (!filters.status.unassigned && status.includes('unassigned')) return false;
      if (!filters.status.conflicts && status.includes('conflicts')) return false;
      return true;
    });
  }, [filters]);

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

          <SchedulerFilters filters={filters} setFilters={setFilters} courseData={mockCourseData} />
          <SchedulerTable data={filteredData} />
        </main>
      </div>
    </div>
  );
}