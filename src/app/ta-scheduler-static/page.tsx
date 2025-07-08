"use client";
import Sidebar from '@/components/ui/sidebar';
import SchedulerFilters from '@/components/scheduler/static/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/static/SchedulerTable';
import ProfileButton from '@/components/ProfileButton';
import { NotificationsButton } from '@/components/NotificationsButton';
import { useState, useMemo } from 'react';
import { mockCourseData } from '@/components/scheduler/static/mockCourseData';

export default function TASchedulerStaticPage() {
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
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              TA Scheduler - Reports
            </h1>
            <p className="text-gray-600">Generate reports and analytics for TA assignments</p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            <SchedulerFilters filters={filters} setFilters={setFilters} courseData={mockCourseData} />
            <SchedulerTable data={filteredData} />
          </div>
        </main>
      </div>
    </div>
  );
} 