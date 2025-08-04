"use client";

import Sidebar from "@/components/ui/sidebar";
import Calendar from "@/components/scheduler/ta-assigning/Calendar";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import TAPanel from "@/components/scheduler/ta-assigning/TAPanel";
import CourseInfo from "@/components/scheduler/ta-assigning/CourseInfo";
import ScheduleCalendar from "@/components/scheduler/ta-assigning/ScheduleCalendar";
import TAApplicationSidebar from "@/components/scheduler/TAApplicationSidebar";
import ProfileButton from "@/components/ProfileButton";
import { NotificationsButton } from "@/components/NotificationsButton";
import { useRouter, useSearchParams } from "next/navigation";
import CalendarWithEvents from "@/components/calendar/CalendarWithEvents";
import { ChevronLeft, Calendar as CalendarIcon, BookOpen, Users, Clock, ChevronDown, ChevronUp, User } from "lucide-react";
import InstructorAssignment from '@/components/admin/sections/InstructorAssignment';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

// Define view states for better navigation
type ViewState = 'terms' | 'courses' | 'calendar' | 'assign';

export default function TASchedulingPage() {
  // Core state
  const [currentView, setCurrentView] = useState<ViewState>('terms');
  const [selectedTerm, setSelectedTerm] = useState<any>(null);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [user, setUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);

  // Data state
  const [terms, setTerms] = useState<any[]>([]);
  const [recentTerms, setRecentTerms] = useState<any[]>([]);
  const [pastTerms, setPastTerms] = useState<any[]>([]);
  const [showPastTerms, setShowPastTerms] = useState(false);
  const [courses, setCourses] = useState<any[]>([]);
  const [currentTerm, setCurrentTerm] = useState<any>(null);
  const [showAllTerms, setShowAllTerms] = useState(false);

  // Loading states
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [loadingCourses, setLoadingCourses] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Modal states
  const [showAssignTAModal, setShowAssignTAModal] = useState(false);
  const [showNoInstructorModal, setShowNoInstructorModal] = useState(false);
  const [showInstructorDialog, setShowInstructorDialog] = useState(false);
  const [selectedCourseForInstructor, setSelectedCourseForInstructor] = useState<any>(null);
  const [clickedCourse, setClickedCourse] = useState<any>(null);
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [availableApplicants, setAvailableApplicants] = useState<any[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);

  // Legacy states (keeping for compatibility)
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);
  const [viewingTA, setViewingTA] = useState<number | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [courseDetails, setCourseDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  const router = useRouter();
  const searchParams = useSearchParams();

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

  // Handle URL parameters for direct course navigation
  useEffect(() => {
    if (!authLoading) {
      const courseId = searchParams.get('courseId');
      const termCode = searchParams.get('termCode');
      
      if (courseId && termCode) {
        // We'll handle the navigation after terms are loaded
        // Store the target course info for later use
        localStorage.setItem('targetCourseId', courseId);
        localStorage.setItem('targetTermCode', termCode);
      }
    }
  }, [authLoading, searchParams]);

  // Fetch terms when component mounts
  useEffect(() => {
    if (!authLoading) {
      fetchTerms();
    }
  }, [authLoading]);

  // Fetch courses when term is selected
  useEffect(() => {
    if (selectedTerm) {
      fetchCourses();
    }
  }, [selectedTerm]);

  const fetchTerms = async () => {
    try {
      setLoadingTerms(true);
      setError(null);
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoadingTerms(false);
        return;
      }

      const response = await fetch(`/api/ta-assigning/terms?showAll=${showAllTerms}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch terms');
      }

      const data = await response.json();
      setTerms([...(data.recentTerms || []), ...(data.pastTerms || [])]);
      setRecentTerms(data.recentTerms || []);
      setPastTerms(data.pastTerms || []);
      setCurrentTerm(data.currentTerm);
      
      // Debug information
      console.log('Terms API Response:', {
        showAllTerms,
        totalTerms: data.totalTerms,
        hasMoreTerms: data.hasMoreTerms,
        currentTerm: data.currentTerm,
        recentTermsCount: data.recentTerms?.length,
        pastTermsCount: data.pastTerms?.length,
        totalTermsCount: (data.recentTerms?.length || 0) + (data.pastTerms?.length || 0)
      });
      
      // Handle automatic navigation if URL parameters are provided
      const targetCourseId = localStorage.getItem('targetCourseId');
      const targetTermCode = localStorage.getItem('targetTermCode');
      
      if (targetCourseId && targetTermCode) {
        // Find the target term
        const targetTerm = [...(data.recentTerms || []), ...(data.pastTerms || [])]
          .find(term => term.code === targetTermCode);
        
        if (targetTerm) {
          // Automatically select the term and navigate to courses
          setSelectedTerm(targetTerm);
          setCurrentView('courses');
          
          // Clear the stored parameters
          localStorage.removeItem('targetCourseId');
          localStorage.removeItem('targetTermCode');
        }
      }
      
      setLoadingTerms(false);
    } catch (err: any) {
      setError(err.message);
      setLoadingTerms(false);
    }
  };

  const fetchTermsWithParam = async (showAll: boolean) => {
    try {
      setLoadingTerms(true);
      setError(null);
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoadingTerms(false);
        return;
      }

      const response = await fetch(`/api/ta-assigning/terms?showAll=${showAll}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch terms');
      }

      const data = await response.json();
      setTerms([...(data.recentTerms || []), ...(data.pastTerms || [])]);
      setRecentTerms(data.recentTerms || []);
      setPastTerms(data.pastTerms || []);
      setCurrentTerm(data.currentTerm);
      
      // Debug information
      console.log('Terms API Response:', {
        showAllTerms: showAll,
        totalTerms: data.totalTerms,
        hasMoreTerms: data.hasMoreTerms,
        currentTerm: data.currentTerm,
        recentTermsCount: data.recentTerms?.length,
        pastTermsCount: data.pastTerms?.length,
        totalTermsCount: (data.recentTerms?.length || 0) + (data.pastTerms?.length || 0)
      });
      
      // NO AUTO-SELECTION - let user choose what they want
      setLoadingTerms(false);
    } catch (err: any) {
      setError(err.message);
      setLoadingTerms(false);
    }
  };

  const fetchCourses = async () => {
    try {
      setLoadingCourses(true);
      setError(null);
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoadingCourses(false);
        return;
      }

      const response = await fetch(`/api/ta-assigning?termId=${selectedTerm.id}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch courses');
      }

      const data = await response.json();
      setCourses(data.courses || []);
      setSummary(data.summary);
      setCurrentView('courses');
      
      // Handle automatic course selection if URL parameters were provided
      const targetCourseId = searchParams.get('courseId');
      if (targetCourseId && data.courses) {
        const targetCourse = data.courses.find((course: any) => course.id === targetCourseId);
        if (targetCourse) {
          // Automatically select the course and navigate to calendar view
          setSelectedCourse(targetCourse);
          setCurrentView('calendar');
          
          // Clear URL parameters by navigating to clean URL
          router.replace('/ta-assigning');
        }
      }
      
      setLoadingCourses(false);
    } catch (err: any) {
      setError(err.message);
      setLoadingCourses(false);
    }
  };

  // Navigation handlers
  const handleTermSelect = (term: any) => {
    setSelectedTerm(term);
  };

  const handleBackToTerms = () => {
    setSelectedTerm(null);
    setSelectedCourse(null);
    setCurrentView('terms');
  };

  const handleCourseSelect = (course: any) => {
    setSelectedCourse(course);
    setCurrentView('calendar');
  };

  const handleBackToCourses = () => {
    setSelectedCourse(null);
    setCurrentView('courses');
  };

  const handleAssignTA = async (applicant: any) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      if (!applicant.canAssign) {
        alert(`${applicant.name} already has 2 courses assigned and cannot be assigned to more courses.`);
        return;
      }

      const offeringId = selectedCourse?.offerings?.[0]?.id;
      if (!offeringId) {
        alert('No course offering found');
        return;
      }

      const response = await fetch(`/api/ta-assigning/${selectedCourse.id}/assign`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          applicantId: applicant.id,
          offeringId: offeringId,
          assignedHours: 10,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign TA');
      }

      alert(`Successfully assigned ${applicant.name} to ${selectedCourse?.code}!`);
      setShowAssignTAModal(false);
      
      if (selectedCourse) {
        fetchCourseDetails(selectedCourse.id);
        fetchAvailableApplicants(selectedCourse.id);
      }
    } catch (error: any) {
      console.error('Error assigning TA:', error);
      alert(`Failed to assign TA: ${error.message}`);
    }
  };

  const handleViewTAProfile = (applicant: any) => {
    setSelectedApplicant(applicant);
    setShowAssignTAModal(false);
  };

  const fetchAvailableApplicants = async (courseId: string) => {
    try {
      setLoadingApplicants(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch(`/api/ta-assigning/${courseId}/applicants?t=${Date.now()}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch applicants');
      }

      const data = await response.json();
      setAvailableApplicants(data.applicants || []);
      setLoadingApplicants(false);
    } catch (err: any) {
      setError(err.message);
      setLoadingApplicants(false);
    }
  };

  const handleOpenAssignModal = () => {
    if (selectedCourse) {
      fetchAvailableApplicants(selectedCourse.id);
      setShowAssignTAModal(true);
    }
  };

  // Handle instructor assignment button click
  const handleAssignInstructor = (course: any) => {
    setSelectedCourseForInstructor(course);
    setShowInstructorDialog(true);
  };

  // Handle instructor assignment completion
  const handleInstructorAssigned = () => {
    setShowInstructorDialog(false);
    setSelectedCourseForInstructor(null);
    // Refresh the courses data to show updated instructor status
    if (selectedTerm) {
      fetchCourses();
    }
  };

  const fetchCourseDetails = async (courseId: string) => {
    try {
      setLoadingDetails(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch(`/api/ta-assigning/${courseId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch course details');
      }

      const data = await response.json();
      setCourseDetails(data);
      setLoadingDetails(false);
    } catch (err: any) {
      setError(err.message);
      setLoadingDetails(false);
    }
  };

  // Loading component
  const LoadingSpinner = ({ message }: { message: string }) => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );

  // Error component
  const ErrorMessage = ({ message, onRetry }: { message: string; onRetry: () => void }) => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <p className="text-red-600 mb-4">{message}</p>
        <Button onClick={onRetry} className="bg-orange-600 hover:bg-orange-700">
          Retry
        </Button>
      </div>
    </div>
  );

  // Breadcrumb component
  const Breadcrumb = () => {
    const breadcrumbs = [];
    
    if (currentView === 'terms') {
      breadcrumbs.push({ name: 'Terms', active: true });
    } else if (currentView === 'courses') {
      breadcrumbs.push(
        { name: 'Terms', active: false, onClick: handleBackToTerms },
        { name: selectedTerm?.name || 'Courses', active: true }
      );
    } else if (currentView === 'calendar') {
      breadcrumbs.push(
        { name: 'Terms', active: false, onClick: handleBackToTerms },
        { name: selectedTerm?.name || 'Courses', active: false, onClick: handleBackToCourses },
        { name: selectedCourse?.code || 'Course', active: true }
      );
    }

    return (
      <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6">
        {breadcrumbs.map((crumb, index) => (
          <div key={index} className="flex items-center">
            {index > 0 && <ChevronLeft className="w-4 h-4 mx-2" />}
            {crumb.onClick ? (
              <button
                onClick={crumb.onClick}
                className="hover:text-orange-600 transition-colors"
              >
                {crumb.name}
              </button>
            ) : (
              <span className={crumb.active ? 'text-gray-900 font-medium' : ''}>
                {crumb.name}
              </span>
            )}
          </div>
        ))}
      </nav>
    );
  };

  // Auth loading
  if (authLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <LoadingSpinner message="Loading authorization..." />
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <ErrorMessage message={error} onRetry={fetchTerms} />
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
              {currentView === 'terms' && 'Select Term'}
              {currentView === 'courses' && 'Select Course'}
              {currentView === 'calendar' && `${selectedCourse?.code} Calendar`}
            </h1>
            <p className="text-gray-600">
              {currentView === 'terms' && 'Select a term to assign TAs to courses'}
              {currentView === 'courses' && `Select a course in ${selectedTerm?.name} to assign TAs to its sections`}
              {currentView === 'calendar' && `Calendar view for ${selectedCourse?.code} - ${selectedCourse?.title}`}
            </p>
            {/* Breadcrumb info in header */}
            {currentView === 'courses' && (
              <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                <button onClick={handleBackToTerms} className="hover:text-orange-600 transition-colors">
                  Terms
                </button>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-gray-900 font-medium">{selectedTerm?.name}</span>
              </div>
            )}
            {currentView === 'calendar' && (
              <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                <button onClick={handleBackToTerms} className="hover:text-orange-600 transition-colors">
                  Terms
                </button>
                <ChevronLeft className="w-4 h-4" />
                <button onClick={handleBackToCourses} className="hover:text-orange-600 transition-colors">
                  {selectedTerm?.name}
                </button>
                <ChevronLeft className="w-4 h-4" />
                <span className="text-gray-900 font-medium">{selectedCourse?.code}</span>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            {/* Assign TA button removed */}
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        {/* Main Content */}
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            {/* Terms View */}
            {currentView === 'terms' && (
              <div>
                {loadingTerms ? (
                  <LoadingSpinner message="Loading terms..." />
                ) : terms.length === 0 ? (
                  <div className="text-center py-12">
                    <CalendarIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No terms available for TA assigning</p>
                    <Button 
                      onClick={() => {
                        const newShowAllTerms = !showAllTerms;
                        setShowAllTerms(newShowAllTerms);
                        setSelectedTerm(null);
                        setTimeout(() => fetchTermsWithParam(newShowAllTerms), 100);
                      }} 
                      className="bg-orange-600 hover:bg-orange-700"
                    >
                      Show All Terms
                    </Button>
                  </div>
                ) : (
                  <div>
                    {/* Recent Terms Section */}
                    {recentTerms.length > 0 && (
                      <div className="mb-8">
                        <h2 className="text-xl font-semibold text-gray-900 mb-4">Recent Terms</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                          {recentTerms.map((term) => (
                            <div
                              key={term.id}
                              className={`bg-white rounded-lg shadow-md p-6 border border-gray-200 transition-all ${
                                currentTerm?.id === term.id ? 'border-green-500 bg-green-50' : ''
                              } ${
                                term.offeringCount === 0 
                                  ? 'opacity-50 cursor-not-allowed' 
                                  : 'hover:shadow-lg cursor-pointer'
                              }`}
                              onClick={() => term.offeringCount > 0 && handleTermSelect(term)}
                            >
                              <div className="flex items-center justify-between mb-2">
                                <h3 className="text-lg font-semibold text-gray-900">
                                  {term.name}
                                </h3>
                                {currentTerm?.id === term.id && (
                                  <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full">
                                    Current
                                  </span>
                                )}
                              </div>
                              <p className="text-gray-600 text-sm mb-4">
                                {new Date(term.startDate).toLocaleDateString()} - {new Date(term.endDate).toLocaleDateString()}
                              </p>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Courses:</span>
                                <span className={`font-medium ${term.offeringCount === 0 ? 'text-gray-400' : ''}`}>
                                  {term.offeringCount}
                                </span>
                              </div>
                              {term.offeringCount === 0 && (
                                <p className="text-xs text-gray-400 mt-2">No courses available</p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Show All Terms Toggle Button */}
                    <div className="flex justify-center mt-8 mb-6">
                      <Button
                        onClick={() => {
                          const newShowAllTerms = !showAllTerms;
                          setShowAllTerms(newShowAllTerms);
                          setSelectedTerm(null);
                          setTimeout(() => fetchTermsWithParam(newShowAllTerms), 100);
                        }}
                        variant="outline"
                        className="flex items-center gap-2 border-gray-300 hover:border-orange-300 hover:bg-orange-50 text-gray-700 hover:text-orange-700 transition-colors"
                      >
                        {showAllTerms ? (
                          <>
                            <ChevronUp className="w-4 h-4" />
                            Show Recent Only
                          </>
                        ) : (
                          <>
                            <ChevronDown className="w-4 h-4" />
                            Show All Terms
                          </>
                        )}
                      </Button>
                    </div>

                    {/* Past Terms Section */}
                    {pastTerms.length > 0 && (
                      <div>
                        <button
                          onClick={() => setShowPastTerms(!showPastTerms)}
                          className="flex items-center gap-2 mb-4 hover:text-gray-700 transition-colors cursor-pointer"
                        >
                          <h2 className="text-xl font-semibold text-gray-900">
                            Past Terms
                          </h2>
                          {showPastTerms ? (
                            <ChevronUp className="w-4 h-4 text-gray-500" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          )}
                        </button>
                        {showPastTerms && (
                          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                            {pastTerms.map((term) => (
                              <div
                                key={term.id}
                                className={`bg-white rounded-lg shadow-md p-6 border border-gray-200 transition-all ${
                                  term.offeringCount === 0 
                                    ? 'opacity-50 cursor-not-allowed' 
                                    : 'hover:shadow-lg cursor-pointer'
                                }`}
                                onClick={() => term.offeringCount > 0 && handleTermSelect(term)}
                              >
                                <div className="flex items-center justify-between mb-2">
                                  <h3 className="text-lg font-semibold text-gray-900">
                                    {term.name}
                                  </h3>
                                </div>
                                <p className="text-gray-600 text-sm mb-4">
                                  {new Date(term.startDate).toLocaleDateString()} - {new Date(term.endDate).toLocaleDateString()}
                                </p>
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Courses:</span>
                                  <span className={`font-medium ${term.offeringCount === 0 ? 'text-gray-400' : ''}`}>
                                    {term.offeringCount}
                                  </span>
                                </div>
                                {term.offeringCount === 0 && (
                                  <p className="text-xs text-gray-400 mt-2">No courses available</p>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* Courses View */}
            {currentView === 'courses' && (
              <div>
                {loadingCourses ? (
                  <LoadingSpinner message="Loading courses..." />
                ) : courses.length === 0 ? (
                  <div className="text-center py-12">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No courses available for this term</p>
                    <p className="text-sm text-gray-500">Courses will appear here once they are added to the system.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {courses.map((course) => (
                      <div
                        key={course.id}
                        className={`bg-white rounded-lg shadow-md p-6 border border-gray-200 transition-all ${
                          course.hasInstructor 
                            ? 'hover:shadow-lg cursor-pointer' 
                            : 'opacity-60 cursor-not-allowed'
                        }`}
                        onClick={() => {
                          if (!course.hasInstructor) {
                            setShowNoInstructorModal(true);
                            setClickedCourse(course);
                            return;
                          }
                          handleCourseSelect(course);
                        }}
                      >
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          {course.code}
                        </h3>
                        <p className="text-gray-600 text-sm mb-4">{course.title}</p>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span className="text-gray-500">Status:</span>
                            <span className={`font-medium ${
                              course.status === 'Fully Assigned' ? 'text-green-600' :
                              course.status === 'Partially Assigned' ? 'text-yellow-600' :
                              course.status === 'Pending' ? 'text-orange-600' : 'text-gray-600'
                            }`}>
                              {course.status}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">TAs Assigned:</span>
                            <span className="font-medium">{course.totalTAsAssigned}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-500">Instructor:</span>
                            <span className={`font-medium ${course.hasInstructor ? 'text-green-600' : 'text-red-600'}`}>
                              {course.hasInstructor ? 'Assigned' : 'Not Assigned'}
                            </span>
                          </div>
                        </div>
                        
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <p className="text-xs text-gray-500">
                            {course.totalOfferings} offering{course.totalOfferings !== 1 ? 's' : ''}
                            {course.offeringsWithInstructor > 0 && course.offeringsWithInstructor < course.totalOfferings && (
                              <span className="text-orange-600 ml-1">
                                ({course.offeringsWithInstructor} with instructor)
                              </span>
                            )}
                          </p>
                          {!course.hasInstructor && (
                            <div className="flex items-center justify-between mt-2">
                              <p className="text-xs text-red-500">
                                No instructor assigned
                              </p>
                                                             <Button
                                 variant="outline"
                                 size="sm"
                                 onClick={(e) => {
                                   e.stopPropagation();
                                   handleAssignInstructor(course);
                                 }}
                                 className="bg-blue-600 text-white border-blue-600 hover:bg-blue-700 text-xs"
                               >
                                 <User className="h-3 w-3 mr-1" />
                                 Assign
                               </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Calendar View */}
            {currentView === 'calendar' && selectedCourse && (
              <div>
                <CalendarWithEvents courseId={selectedCourse.id} />
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Assign TA Modal */}
      {showAssignTAModal && selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  Assign TA to {selectedCourse.code}
                </h2>
                <p className="text-gray-600 mt-1">
                  Select a TA applicant to assign to this course
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => selectedCourse && fetchAvailableApplicants(selectedCourse.id)}
                  className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Refresh applicants"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                </button>
                <button
                  onClick={() => setShowAssignTAModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto max-h-[70vh]">
              {loadingApplicants ? (
                <LoadingSpinner message="Loading applicants..." />
              ) : availableApplicants.length === 0 ? (
                <div className="text-center py-12">
                  <p className="text-gray-600 mb-4">No available applicants for this course</p>
                  <p className="text-sm text-gray-500">All applicants may have already been assigned or there are no applications yet.</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {availableApplicants.map((applicant) => (
                    <div
                      key={applicant.id}
                      className={`rounded-lg p-4 border transition-colors ${
                        !applicant.canAssign 
                          ? 'bg-red-50 border-red-200' 
                          : 'bg-gray-50 border-gray-200 hover:border-orange-300'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{applicant.name}</h3>
                          <p className="text-sm text-gray-600">{applicant.email}</p>
                        </div>
                        <div className="flex flex-col items-end gap-1">
                          <span className={`px-2 py-1 text-xs rounded-full ${
                            applicant.status === 'offered' ? 'bg-green-100 text-green-800' :
                            applicant.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }`}>
                            {applicant.status}
                          </span>
                          {!applicant.canAssign && (
                            <span className="px-2 py-1 text-xs bg-red-100 text-red-800 rounded-full">
                              Max Courses
                            </span>
                          )}
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Phone:</span>
                          <span className="font-medium">{applicant.phone || 'Not provided'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Verified:</span>
                          <span className={`font-medium ${applicant.isVerified ? 'text-green-600' : 'text-red-600'}`}>
                            {applicant.isVerified ? 'Yes' : 'No'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Member Since:</span>
                          <span className="font-medium">{applicant.memberDuration}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Current Load:</span>
                          <span className="font-medium">{applicant.currentLoad || 0} hours</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Courses Assigned:</span>
                          <span className={`font-medium ${applicant.coursesAssigned >= 2 ? 'text-red-600' : ''}`}>
                            {applicant.coursesAssigned || 0}/2
                          </span>
                        </div>
                      </div>
                      
                      {(applicant.cvUrl || applicant.coverLetter) && (
                        <div className="mt-3">
                          <p className="text-xs text-gray-600 mb-2">Application Materials:</p>
                          <div className="flex flex-wrap gap-1">
                            {applicant.cvUrl && (
                              <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">
                                CV Available
                              </span>
                            )}
                            {applicant.coverLetter && (
                              <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded">
                                Cover Letter
                              </span>
                            )}
                          </div>
                        </div>
                      )}
                      
                      <div className="mt-4 flex gap-2">
                        <Button
                          onClick={() => handleAssignTA(applicant)}
                          className="flex-1 bg-orange-600 hover:bg-orange-700 text-white text-sm"
                          disabled={applicant.status === 'offered' || !applicant.canAssign}
                        >
                          {applicant.status === 'offered' ? 'Already Offered' : 
                           !applicant.canAssign ? 'Max Courses (2)' : 'Assign TA'}
                        </Button>
                        <Button
                          onClick={() => handleViewTAProfile(applicant)}
                          className="bg-gray-200 hover:bg-gray-300 text-gray-800 text-sm"
                        >
                          View Profile
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* No Instructor Modal */}
      {showNoInstructorModal && clickedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" />
                </svg>
              </div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">No Instructor Assigned</h2>
              <div className="bg-gray-50 rounded-lg p-4 mb-4">
                <h3 className="font-semibold text-gray-900 mb-2">{clickedCourse.code}</h3>
                <p className="text-gray-600 text-sm">{clickedCourse.title}</p>
                <p className="text-gray-500 text-xs mt-1">
                  {clickedCourse.totalOfferings} offering{clickedCourse.totalOfferings !== 1 ? 's' : ''} • {clickedCourse.offeringsWithInstructor} with instructor
                </p>
              </div>
              <p className="text-gray-600 mb-4">
                This course does not have an instructor assigned to all its offerings. 
                You need to assign an instructor first before you can assign TAs to this course.
              </p>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
                <p className="text-sm text-blue-800">
                  <strong>Next Step:</strong> Go to the Management section to assign an instructor to this course.
                </p>
              </div>
              <Button
                onClick={() => {
                  setShowNoInstructorModal(false);
                  setClickedCourse(null);
                }}
                className="bg-orange-600 hover:bg-orange-700 text-white"
              >
                Got it
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* TA Application Sidebar */}
      {viewingTA !== null && courseDetails && (
        <div className="z-50">
          <TAApplicationSidebar 
            ta={courseDetails.taList[viewingTA]} 
            onClose={() => setViewingTA(null)} 
          />
        </div>
      )}

      {/* TA Applicant Profile Sidebar */}
      {selectedApplicant && (
        <div className="z-50">
          <TAApplicationSidebar 
            ta={selectedApplicant} 
            onClose={() => setSelectedApplicant(null)} 
          />
        </div>
      )}

      {/* Instructor Assignment Dialog */}
      <Dialog open={showInstructorDialog} onOpenChange={setShowInstructorDialog}>
        <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              Assign Instructor to {selectedCourseForInstructor?.code}
            </DialogTitle>
          </DialogHeader>
          <div className="mt-4">
                         <InstructorAssignment 
               preselectedCourseId={selectedCourseForInstructor?.id}
               preselectedTermCode={selectedTerm?.code}
               onInstructorAssigned={handleInstructorAssigned}
             />
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
} 