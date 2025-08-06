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
  onFiltersChange,
  userRoles
}: { 
  activeFilters: { termId: string; courseId: string; taId: string };
  onFiltersChange: (filters: { termId: string; courseId: string; taId: string }) => void;
  userRoles: string[];
}) => {
  const [terms, setTerms] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [tas, setTas] = useState<any[]>([]);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [loadingTAs, setLoadingTAs] = useState(false);

  // Check if user is a scheduler/admin who can see all TAs
  const canViewAllTAs = userRoles.includes("ta_scheduler") || userRoles.includes("admin") || userRoles.includes("super_admin");

  // Fetch terms
  useEffect(() => {
    setLoadingTerms(true);
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    // Use the new dashboard filters API
    fetch('/api/dashboard/filters', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to fetch terms: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setTerms(data.terms || []);
        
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
  }, [activeFilters.termId, onFiltersChange, userRoles]);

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
    
    // Use the new dashboard filters API with termId parameter
    fetch(`/api/dashboard/filters?termId=${activeFilters.termId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to fetch courses: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setCourses(data.courses || []);
      })
      .catch(error => {
        console.error('Error fetching courses:', error);
        setCourses([]);
      })
      .finally(() => {
        setLoadingCourses(false);
      });
  }, [activeFilters.termId, onFiltersChange, userRoles]);

  // Fetch TAs when course changes - Only for users who can view all TAs
  useEffect(() => {
    if (!canViewAllTAs) {
      setTas([]);
      return;
    }

    if (!activeFilters.courseId && !activeFilters.termId) {
      setTas([]);
      // Reset taId when no course or term is selected
      onFiltersChange({ ...activeFilters, taId: '' });
      return;
    }

    setLoadingTAs(true);
    const token = localStorage.getItem('token') || sessionStorage.getItem('token');
    
    // Use the new dashboard filters API
    const endpoint = activeFilters.termId ? `/api/dashboard/filters?termId=${activeFilters.termId}` : '/api/dashboard/filters';
    
    fetch(endpoint, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    })
      .then(res => {
        if (!res.ok) {
          throw new Error(`Failed to fetch TAs: ${res.status}`);
        }
        return res.json();
      })
      .then(data => {
        setTas(data.tas || []);
      })
      .catch(error => {
        console.error('Error fetching TAs:', error);
        setTas([]);
      })
      .finally(() => {
        setLoadingTAs(false);
      });
  }, [activeFilters.courseId, activeFilters.termId, onFiltersChange, canViewAllTAs]);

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
      <div className={`grid grid-cols-1 ${canViewAllTAs ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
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
                {course.code} - {course.name}
                {course.assignedHours && ` (${course.assignedHours}h)`}
                {course.allocationStatus && ` [${course.allocationStatus}]`}
              </option>
            ))}
          </select>
        </div>

        {/* TA Filter - Only show for schedulers and admins */}
        {canViewAllTAs && (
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
        )}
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
    // Allow all user roles to access the dashboard
    const allowedRoles = ["super_admin", "admin", "instructor", "ta_scheduler", "grad_student", "student"];
    const hasAllowedRole = userData?.roles?.some((role: string) => allowedRoles.includes(role));
    
    if (!hasAllowedRole) {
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
              Dashboard
            </h1>
              <p className="text-gray-600">
              View course schedules and manage your academic activities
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
            {/* Filters - Show for all users, but TA selection will be hidden for non-scheduler users */}
            <SchedulerFilters 
              activeFilters={activeFilters}
              onFiltersChange={setActiveFilters}
              userRoles={user?.roles || []}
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
