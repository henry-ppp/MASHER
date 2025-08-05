"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/ui/sidebar";
import CalendarWithEvents from "@/components/calendar/CalendarWithEvents";
import { NotificationsButton } from "@/components/NotificationsButton";
import ProfileButton from "@/components/ProfileButton";
import { useRouter } from "next/navigation";

// Filter component for scheduler dashboard
const SchedulerFilters = ({ 
  activeFilters, 
  onFiltersChange 
}: { 
  activeFilters: { termId: string; courseId: string; taId: string };
  onFiltersChange: (filters: { termId: string; courseId: string; taId: string }) => void;
}) => {
  const [terms, setTerms] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [tas, setTas] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingTAs, setLoadingTAs] = useState(false);

  // Fetch terms
  useEffect(() => {
    setLoadingTerms(true);
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    fetch('/api/ta-assigning/terms?showAll=true', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => res.json())
      .then(data => {
        const allTerms = [...(data.recentTerms || []), ...(data.pastTerms || [])];
        setTerms(allTerms);
        
        // Set default term to current term if available
        if (data.currentTerm && !activeFilters.termId) {
          onFiltersChange({ ...activeFilters, termId: data.currentTerm.id });
        }
      })
      .catch(error => {
        console.error('Error fetching terms:', error);
      })
      .finally(() => {
        setLoadingTerms(false);
      });
  }, [activeFilters.termId, onFiltersChange]);

  // Fetch courses when term changes
  useEffect(() => {
    if (!activeFilters.termId) {
      setCourses([]);
      // Reset courseId when term changes
      onFiltersChange({ ...activeFilters, courseId: '', taId: '' });
      return;
    }

    setLoadingCourses(true);
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    fetch(`/api/ta-assigning?termId=${activeFilters.termId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => res.json())
      .then(data => {
        setCourses(data.courses || []);
      })
      .catch(error => {
        console.error('Error fetching courses:', error);
      })
      .finally(() => {
        setLoadingCourses(false);
      });
  }, [activeFilters.termId, onFiltersChange]);

  // Fetch TAs when course changes
  useEffect(() => {
    if (!activeFilters.courseId && !activeFilters.termId) {
      setTas([]);
      // Reset taId when no course or term is selected
      onFiltersChange({ ...activeFilters, taId: '' });
      return;
    }

    setLoadingTAs(true);
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    // If we have a specific course, fetch TAs for that course
    if (activeFilters.courseId) {
      fetch(`/api/ta-assigning/${activeFilters.courseId}/applicants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
        .then(res => res.json())
        .then(data => {
          setTas(data.applicants || []);
        })
        .catch(error => {
          console.error('Error fetching TAs:', error);
        })
        .finally(() => {
          setLoadingTAs(false);
        });
    } else if (activeFilters.termId) {
      // If "All Courses" is selected, fetch all TAs for the term
      fetch(`/api/ta-assigning/term/${activeFilters.termId}/applicants`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
        .then(res => res.json())
        .then(data => {
          setTas(data.applicants || []);
        })
        .catch(error => {
          console.error('Error fetching TAs for term:', error);
        })
        .finally(() => {
          setLoadingTAs(false);
        });
    }
  }, [activeFilters.courseId, activeFilters.termId, onFiltersChange]);

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...activeFilters, [key]: value };
    
    // Reset dependent filters
    if (key === 'termId') {
      newFilters.courseId = '';
      newFilters.taId = '';
    } else if (key === 'courseId') {
      newFilters.taId = '';
      // If "All Courses" is selected (empty value), clear the courseId
      if (!value) {
        newFilters.courseId = '';
      }
    }
    
    onFiltersChange(newFilters);
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 mb-6">
      <h3 className="text-lg font-semibold text-gray-800 mb-4">Filter Schedule</h3>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Term Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Term
          </label>
          <select
            value={activeFilters.termId}
            onChange={(e) => handleFilterChange('termId', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={loadingTerms}
          >
            <option value="">Select Term</option>
            {terms.map((term) => (
              <option key={term.id} value={term.id}>
                {term.name}
              </option>
            ))}
          </select>
        </div>

        {/* Course Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Course
          </label>
          <select
            value={activeFilters.courseId}
            onChange={(e) => handleFilterChange('courseId', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={loadingCourses || !activeFilters.termId}
          >
            <option value="">All Courses</option>
            {courses.map((course) => (
              <option key={course.id} value={course.id}>
                {course.code}
              </option>
            ))}
          </select>
        </div>

        {/* TA Filter */}
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Teaching Assistant
          </label>
          <select
            value={activeFilters.taId}
            onChange={(e) => handleFilterChange('taId', e.target.value)}
            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent"
            disabled={loadingTAs || (!activeFilters.courseId && !activeFilters.termId)}
          >
            <option value="">All TAs</option>
            {tas.map((ta) => (
              <option key={ta.id} value={ta.id}>
                {ta.name}
              </option>
            ))}
          </select>
      </div>
    </div>
  </div>
);
};

export default function DashboardPage() {
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeFilters, setActiveFilters] = useState({ termId: '', courseId: '', taId: '' });

  const router = useRouter();

  // Authorization check
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("ta_scheduler") && !userData?.roles?.includes("admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setAuthLoading(false);
  }, [router]);

  // Loading component
  const LoadingSpinner = ({ message }: { message: string }) => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );

  // Auth loading
  if (authLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <LoadingSpinner message="Loading authorization..." />
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        {/* Header */}
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              Scheduler Dashboard
            </h1>
              <p className="text-gray-600">
              Manage and view course schedules with filtering options
              </p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
          <ProfileButton />
          </div>
        </header>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            {/* Filters */}
            <SchedulerFilters 
              activeFilters={activeFilters}
              onFiltersChange={setActiveFilters}
            />
            
            {/* Calendar */}
            <CalendarWithEvents 
              courseId={activeFilters.courseId || undefined}
              termCode={activeFilters.termId || undefined}
              activeFilters={activeFilters}
              onFiltersChange={setActiveFilters}
            />
          </div>
        </main>
      </div>
    </div>
  );
}
