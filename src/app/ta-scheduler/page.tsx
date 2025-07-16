"use client";
import Header from '@/components/Header';
import TASchedulerSummaryCards from '@/components/scheduler/TASchedulerSummaryCards';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/sidebar';
import { useState, useMemo, useEffect } from 'react';
import { Filters, CourseData } from '@/types/ta-scheduler';

export default function TASchedulerPage() {
  const [filters, setFilters] = useState<Filters>({
    course: '',
    term: '',
    heavyLoad: false,
    conflict: false,
    status: {
      assigned: true,
      partiallyAssigned: true,
      unassigned: true,
      conflicts: true,
    }
  });

  const [courseData, setCourseData] = useState<CourseData[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        const response = await fetch('/api/ta-scheduler/data');
        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        
        if (data.error) {
          throw new Error(data.error);
        }
        
        setCourseData(data.courseData || []);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err instanceof Error ? err.message : 'Failed to fetch data');
        setCourseData([]);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  // Filtering logic updated for new data structure
  const filteredData = useMemo(() => {
    if (isLoading || error) return [];
    
    return courseData.filter(course => {
      if (filters.course && course.course !== filters.course) return false;
      if (filters.term && course.term !== filters.term) return false;
      if (filters.heavyLoad && course.tasWithHeavyLoad === 0) return false;
      if (filters.conflict && course.courseStatus !== 'Conflicts') return false;
      
      const status = course.courseStatus.toLowerCase();
      if (!filters.status.assigned && status === 'assigned') return false;
      if (!filters.status.partiallyAssigned && status === 'partially assigned') return false;
      if (!filters.status.unassigned && status === 'unassigned') return false;
      if (!filters.status.conflicts && status === 'conflicts') return false;
      
      return true;
    });
  }, [courseData, filters, isLoading, error]);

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

          <SchedulerFilters 
            filters={filters} 
            setFilters={setFilters} 
            courseData={courseData} 
          />
          <SchedulerTable 
            data={filteredData} 
            isLoading={isLoading}
            error={error}
          />
        </main>
      </div>
    </div>
  );
}