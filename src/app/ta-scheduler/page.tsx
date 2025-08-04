"use client";
import UpdateHeader from '@/components/ui/updateHeader';
import TASchedulerSummaryCards from '@/components/scheduler/TASchedulerSummaryCards';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import SchedulerTable from '@/components/scheduler/SchedulerTable';
import AnalyticsSidebar from '@/components/ui/updateSidebar';
import { useState, useMemo, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Filters, CourseData } from '@/types/ta-scheduler';

export default function TASchedulerPage() {
  const [filters, setFilters] = useState<Filters>({
    course: '',
    term: '', // No default term - allow viewing all terms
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
  const [loading, setLoading] = useState(true);
  const [selectedTermName, setSelectedTermName] = useState('');
  const [user, setUser] = useState<any>(null);
  const router = useRouter();

  // Authorization check
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("ta_scheduler") && !userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setLoading(false);
  }, [router]);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        setError(null);
        
        // Get auth token from localStorage
        const token = localStorage.getItem('token');
        if (!token) {
          throw new Error('Authentication required');
        }
        
        const response = await fetch('/api/ta-scheduler/data', {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });
        
        if (!response.ok) {
          if (response.status === 401) {
            throw new Error('Authentication failed. Please log in again.');
          } else if (response.status === 403) {
            throw new Error('Access denied. TA Scheduler role required.');
          } else {
            throw new Error(`HTTP error! status: ${response.status}`);
          }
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

    if (!loading) {
      fetchData();
    }
  }, [loading]);

  // Fetch term name when term is selected
  useEffect(() => {
    const fetchTermName = async () => {
      if (!filters.term) {
        setSelectedTermName('');
        return;
      }

      try {
        const token = localStorage.getItem('token');
        if (!token) return;

        const response = await fetch(`/api/admin/terms?code=${filters.term}`, {
          headers: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        });

        if (response.ok) {
          const terms = await response.json();
          if (terms.length > 0) {
            setSelectedTermName(terms[0].name);
          } else {
            setSelectedTermName(filters.term); // Fallback to code if name not found
          }
        } else {
          setSelectedTermName(filters.term); // Fallback to code if API fails
        }
      } catch (error) {
        console.error('Error fetching term name:', error);
        setSelectedTermName(filters.term); // Fallback to code
      }
    };

    fetchTermName();
  }, [filters.term]);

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

  const availableTerms = Array.from(new Set(courseData.map(c => c.term)));
  const isValidTerm = filters.term && availableTerms.includes(filters.term);

  if (loading) {
    return (
      <div className="flex h-screen">
        <AnalyticsSidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading scheduler dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-gray-50 text-gray-800">
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col overflow-hidden">
        <UpdateHeader 
          heading="TA Scheduler Dashboard"
          subheading="Manage TA assignments and course scheduling"
        />
        <main className="flex-1 overflow-y-auto p-8">
          <section className="mb-6">
            <h2 className="text-xl font-semibold mb-4">
              {selectedTermName ? `${selectedTermName} Summary` : 'All Terms Summary'}
            </h2>
            {isValidTerm ? (
              <TASchedulerSummaryCards term={filters.term} filters={filters} />
            ) : (
              <TASchedulerSummaryCards filters={filters} />
            )}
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