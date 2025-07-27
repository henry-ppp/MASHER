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
import { useRouter } from "next/navigation";
import CalendarWithEvents from "@/components/calendar/CalendarWithEvents";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar as CalendarIcon, BookOpen, Users, ArrowRight, CheckCircle } from "lucide-react";

interface Term {
  id: string;
  code: string;
  name: string;
  displayName: string;
  startDate: string;
  endDate: string;
}

export default function TASchedulingPage() {
  const [selectedTab, setSelectedTab] = useState("TAs");
  const [selectedTA, setSelectedTA] = useState(0);
  const [viewingTA, setViewingTA] = useState<number | null>(null);
  
  // State for backend data
  const [courses, setCourses] = useState<any[]>([]);
  const [selectedCourse, setSelectedCourse] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [summary, setSummary] = useState<any>(null);
  const [courseDetails, setCourseDetails] = useState<any>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [showAssignTAModal, setShowAssignTAModal] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState<any>(null);
  const [availableApplicants, setAvailableApplicants] = useState<any[]>([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  
  // New state for calendar view
  const [showCalendar, setShowCalendar] = useState(false);
  const [selectedCourseForCalendar, setSelectedCourseForCalendar] = useState<any>(null);

  // New state for term selection
  const [availableTerms, setAvailableTerms] = useState<Term[]>([]);
  const [selectedTerm, setSelectedTerm] = useState<string | null>(null);
  const [loadingTerms, setLoadingTerms] = useState(false);
  const [termError, setTermError] = useState<string | null>(null);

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

  // Fetch available terms when component mounts
  useEffect(() => {
    if (!authLoading) {
      fetchAvailableTerms();
    }
  }, [authLoading]);

  // Fetch courses when term is selected
  useEffect(() => {
    if (selectedTerm) {
      fetchCourses();
    } else {
      setCourses([]);
      setSummary(null);
    }
  }, [selectedTerm]);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseDetails(selectedCourse.id);
    }
  }, [selectedCourse]);

  const fetchAvailableTerms = async () => {
    try {
      setLoadingTerms(true);
      setTermError(null);
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setTermError('Authentication required');
        setLoadingTerms(false);
        return;
      }

      const response = await fetch('/api/terms/available', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch terms');
      }

      const terms = await response.json();
      setAvailableTerms(terms);
      
      // Auto-select the first term if available
      if (terms.length > 0 && !selectedTerm) {
        setSelectedTerm(terms[0].code);
      }
      
      setLoadingTerms(false);
    } catch (err: any) {
      setTermError(err.message);
      setLoadingTerms(false);
    }
  };

  const fetchCourses = async () => {
    if (!selectedTerm) return;
    
    try {
      setLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoading(false);
        return;
      }

      const response = await fetch(`/api/ta-assigning?termCode=${selectedTerm}`, {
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
      
      setLoading(false);
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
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

  const handleCourseClick = (course: any) => {
    if (course && course.id) {
      setSelectedCourseForCalendar(course);
      setShowCalendar(true);
    }
  };

  const handleBackToCourses = () => {
    setShowCalendar(false);
    setSelectedCourseForCalendar(null);
  };

  // Calendar wrapper component with back button
  const CalendarWrapper = () => (
    <div className="w-full">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">
            {selectedCourseForCalendar?.code} - {selectedCourseForCalendar?.title}
          </h2>
          <p className="text-sm text-gray-600 mt-1">Calendar View</p>
        </div>
        <Button
          onClick={handleBackToCourses}
          className="bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-semibold px-6 py-3 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200 flex items-center gap-2"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to Courses
        </Button>
      </div>
      <CalendarWithEvents courseId={selectedCourseForCalendar?.id} />
    </div>
  );

  const closeCourseDetails = () => {
    setSelectedCourse(null);
    setCourseDetails(null);
  };

  const handleAssignTA = async (applicant: any) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      // Check if TA already has 2 courses
      if (!applicant.canAssign) {
        alert(`${applicant.name} already has 2 courses assigned and cannot be assigned to more courses.`);
        return;
      }

      // Get the first offering for the selected course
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
          assignedHours: 10, // Default hours per course
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign TA');
      }

      const result = await response.json();
      
      // Show success message
      alert(`Successfully assigned ${applicant.name} to ${selectedCourse?.code}!`);
      setShowAssignTAModal(false);
      
      // Refresh course details to show updated assignments
      if (selectedCourse) {
        fetchCourseDetails(selectedCourse.id);
        // Also refresh the applicants list to update course counts
        fetchAvailableApplicants(selectedCourse.id);
      }
    } catch (error: any) {
      console.error('Error assigning TA:', error);
      alert(`Failed to assign TA: ${error.message}`);
    }
  };

  const handleViewTAProfile = (applicant: any) => {
    setSelectedApplicant(applicant);
    setShowAssignTAModal(false); // Close the assign modal to show profile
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

  const handleRemoveTA = async (ta: any) => {
    try {
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      if (!confirm(`Are you sure you want to remove ${ta.name} from ${selectedCourse?.code}?`)) {
        return;
      }

      // Get the first offering for the selected course
      const offeringId = selectedCourse?.offerings?.[0]?.id;
      if (!offeringId) {
        alert('No course offering found');
        return;
      }

      console.log('Removing TA:', { ta, courseId: selectedCourse.id, offeringId });

      const response = await fetch(`/api/ta-assigning/${selectedCourse.id}/remove?applicantId=${ta.id}&offeringId=${offeringId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Remove TA error response:', errorData);
        throw new Error(errorData.error || errorData.details || 'Failed to remove TA');
      }

      const result = await response.json();
      console.log('Remove TA success:', result);
      
      // Show success message
      alert(`Successfully removed ${ta.name} from ${selectedCourse?.code}!`);
      
      // Refresh course details to show updated assignments
      if (selectedCourse) {
        fetchCourseDetails(selectedCourse.id);
        // Also refresh the applicants list to update course counts
        fetchAvailableApplicants(selectedCourse.id);
      }
    } catch (error: any) {
      console.error('Error removing TA:', error);
      alert(`Failed to remove TA: ${error.message}`);
    }
  };

  if (authLoading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading authorization...</p>
          </div>
        </div>
      </div>
    );
  }

  if (loadingTerms) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading terms...</p>
          </div>
        </div>
      </div>
    );
  }

  if (termError) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error: {termError}</p>
            <Button onClick={fetchAvailableTerms} className="bg-orange-600 hover:bg-orange-700">
              Retry
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col relative">
        <header className="relative z-10 bg-white/80 backdrop-blur-sm border-b border-gray-200 p-4 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                {showCalendar ? 'Course Calendar' : 'TA Scheduler - Assign TAs'}
              </h1>
              <p className="text-gray-600">
                {showCalendar 
                  ? `Calendar view for ${selectedCourseForCalendar?.code}`
                  : selectedTerm ? `${summary ? summary.totalCourses : 'No'} courses available for ${selectedTerm}` : 'Select a term to view courses'
                }
              </p>
            </div>
            
            {/* Term Selector */}
            {availableTerms.length > 0 && (
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Term:</span>
                <Select value={selectedTerm || ''} onValueChange={setSelectedTerm}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select a term" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableTerms.map((term) => (
                      <SelectItem key={term.id} value={term.code}>
                        {term.name} ({term.code})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            {!selectedTerm ? (
              <div className="max-w-4xl mx-auto">
                <div className="text-center mb-8">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mb-4">
                    <CalendarIcon className="w-8 h-8 text-orange-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900 mb-2">Select a Term</h2>
                  <p className="text-gray-600 text-lg">Choose an academic term to view available courses for TA assignment</p>
                </div>
                
                {loadingTerms ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading available terms...</p>
                    </div>
                  </div>
                ) : availableTerms.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                      <BookOpen className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No Terms Available</h3>
                    <p className="text-gray-600 mb-4">No academic terms are currently available for TA assignment.</p>
                    <p className="text-sm text-gray-500">Please contact an administrator to set up academic terms.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableTerms.map((term) => (
                      <Card
                        key={term.id}
                        className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                          selectedTerm === term.code ? 'ring-2 ring-orange-500 bg-orange-50' : 'hover:border-orange-300'
                        }`}
                        onClick={() => setSelectedTerm(term.code)}
                      >
                        <CardHeader className="p-6 pb-4">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-2 text-gray-600 text-sm">
                              <CalendarIcon className="w-4 h-4" />
                              <span className="font-medium">{term.code}</span>
                            </div>
                            {selectedTerm === term.code && (
                              <CheckCircle className="w-5 h-5 text-orange-600" />
                            )}
                          </div>
                          <h3 className="text-xl font-semibold text-gray-900">{term.name}</h3>
                        </CardHeader>
                        <CardContent className="p-6 pt-0">
                          <div className="space-y-2 text-sm text-gray-600">
                            <div className="flex justify-between">
                              <span>Start Date:</span>
                              <span className="font-medium">{new Date(term.startDate).toLocaleDateString()}</span>
                            </div>
                            <div className="flex justify-between">
                              <span>End Date:</span>
                              <span className="font-medium">{new Date(term.endDate).toLocaleDateString()}</span>
                            </div>
                          </div>
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center gap-2 text-orange-600 text-sm font-medium">
                              <ArrowRight className="w-4 h-4" />
                              Click to view courses
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                )}
              </div>
            ) : (
              <>
                {loading ? (
                  <div className="flex items-center justify-center py-12">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading courses for {selectedTerm}...</p>
                    </div>
                  </div>
                ) : error ? (
                  <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-red-100 rounded-full mb-4">
                      <BookOpen className="w-8 h-8 text-red-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Courses</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <Button onClick={fetchCourses} className="bg-orange-600 hover:bg-orange-700">
                      Retry
                    </Button>
                  </div>
                ) : courses.length === 0 ? (
                  <div className="text-center py-12">
                    <div className="inline-flex items-center justify-center w-16 h-16 bg-gray-100 rounded-full mb-4">
                      <BookOpen className="w-8 h-8 text-gray-600" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No Courses Available</h3>
                    <p className="text-gray-600 mb-4">No courses are available for TA assigning in {selectedTerm}.</p>
                    <div className="flex items-center justify-center gap-4">
                      <Button onClick={() => setSelectedTerm(null)} className="bg-gray-600 hover:bg-gray-700">
                        Back to Terms
                      </Button>
                      <Button onClick={fetchCourses} className="bg-orange-600 hover:bg-orange-700">
                        Refresh
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    {/* Summary Stats */}
                    {summary && (
                      <div className="bg-white rounded-lg border border-gray-200 p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">Summary for {selectedTerm}</h3>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                          <div className="text-center p-4 bg-blue-50 rounded-lg">
                            <div className="text-2xl font-bold text-blue-600">{summary.totalCourses}</div>
                            <div className="text-sm text-blue-600">Total Courses</div>
                          </div>
                          <div className="text-center p-4 bg-green-50 rounded-lg">
                            <div className="text-2xl font-bold text-green-600">{summary.coursesFullyAssigned}</div>
                            <div className="text-sm text-green-600">Fully Assigned</div>
                          </div>
                          <div className="text-center p-4 bg-yellow-50 rounded-lg">
                            <div className="text-2xl font-bold text-yellow-600">{summary.coursesPartiallyAssigned}</div>
                            <div className="text-sm text-yellow-600">Partially Assigned</div>
                          </div>
                          <div className="text-center p-4 bg-orange-50 rounded-lg">
                            <div className="text-2xl font-bold text-orange-600">{summary.coursesPending}</div>
                            <div className="text-sm text-orange-600">Pending</div>
                          </div>
                        </div>
                      </div>
                    )}
                    
                    {/* Course Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {courses.map((course) => (
                        <div
                          key={course.id}
                          className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                          onClick={() => handleCourseClick(course)}
                        >
                          <div className="flex items-start justify-between mb-3">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {course.code}
                            </h3>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                              course.status === 'Fully Assigned' ? 'bg-green-100 text-green-800' :
                              course.status === 'Partially Assigned' ? 'bg-yellow-100 text-yellow-800' :
                              course.status === 'Pending' ? 'bg-orange-100 text-orange-800' : 'bg-gray-100 text-gray-800'
                            }`}>
                              {course.status}
                            </span>
                          </div>
                          <p className="text-gray-600 text-sm mb-4">{course.title}</p>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-500">TAs Assigned:</span>
                              <span className="font-medium">{course.totalTAsAssigned}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-500">Offerings:</span>
                              <span className="font-medium">{course.offerings.length}</span>
                            </div>
                          </div>
                          
                          <div className="mt-4 pt-4 border-t border-gray-200">
                            <div className="flex items-center gap-2 text-orange-600 text-sm font-medium">
                              <ArrowRight className="w-4 h-4" />
                              View details
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </>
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
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading applicants...</p>
                  </div>
                </div>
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
    </div>
  );
} 