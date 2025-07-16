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

  useEffect(() => {
    fetchCourses();
  }, []);

  useEffect(() => {
    if (selectedCourse) {
      fetchCourseDetails(selectedCourse.id);
    }
  }, [selectedCourse]);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      setError(null);
      
      // Get auth token from localStorage or cookies
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        setLoading(false);
        return;
      }

      const response = await fetch('/api/ta-assigning', {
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
    setSelectedCourse(course);
  };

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

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading courses...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-red-600 mb-4">Error: {error}</p>
            <Button onClick={fetchCourses} className="bg-orange-600 hover:bg-orange-700">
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
          <div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
              TA Scheduler - Assign TAs
            </h1>
            <p className="text-gray-600">
              {summary ? `${summary.totalCourses} courses available` : 'Assign and manage TAs for specific courses'}
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto relative z-10">
          <div className="p-8">
            {courses.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600 mb-4">No courses available for TA assigning</p>
                <Button onClick={fetchCourses} className="bg-orange-600 hover:bg-orange-700">
                  Refresh
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {courses.map((course) => (
                  <div
                    key={course.id}
                    className="bg-white rounded-lg shadow-md p-6 border border-gray-200 hover:shadow-lg transition-shadow cursor-pointer"
                    onClick={() => handleCourseClick(course)}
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
                    </div>
                    
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-xs text-gray-500">
                        {course.offerings.length} offering{course.offerings.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Course Details Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-40 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            {/* Header */}
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <div>
                <h2 className="text-2xl font-bold text-gray-900">
                  {selectedCourse.code}: {selectedCourse.title}
                </h2>
                <p className="text-gray-600 mt-1">
                  {courseDetails?.info?.instructor || 'Instructor TBD'} • {courseDetails?.info?.term || 'Term TBD'}
                </p>
              </div>
              <button
                onClick={closeCourseDetails}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Content */}
            <div className="flex-1 overflow-hidden">
              {loadingDetails ? (
                <div className="flex items-center justify-center p-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading course details...</p>
                  </div>
                </div>
              ) : courseDetails ? (
                <div className="flex h-full">
                  {/* Main Content */}
                  <div className="flex-1 p-6 overflow-y-auto">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Course Info */}
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Course Information</h3>
                        <div className="space-y-3">
                          <div className="flex justify-between">
                            <span className="text-gray-600">Lectures:</span>
                            <span className="font-medium">{courseDetails.info?.lectures || 'TBD'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Lab:</span>
                            <span className="font-medium">{courseDetails.info?.lab || 'TBD'}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">TAs Assigned:</span>
                            <span className="font-medium">{courseDetails.info?.taAssigned || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-gray-600">Hours Assigned:</span>
                            <span className="font-medium">{courseDetails.info?.hoursAssigned || 0}</span>
                          </div>
                        </div>
                      </div>

                      {/* Calendar */}
                      <div className="bg-gray-50 rounded-lg p-6">
                        <h3 className="text-lg font-semibold mb-4">Schedule</h3>
                        {courseDetails.calendarEvents && courseDetails.calendarEvents.length > 0 ? (
                          <div className="space-y-2">
                            {courseDetails.calendarEvents.slice(0, 5).map((event: any, index: number) => (
                              <div key={index} className="bg-white p-3 rounded border">
                                <div className="font-medium text-sm">{event.title}</div>
                                <div className="text-xs text-gray-600">
                                  {new Date(event.start).toLocaleDateString()} • {new Date(event.start).toLocaleTimeString()}
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <p className="text-gray-500 text-sm">No scheduled events</p>
                        )}
                      </div>
                    </div>
                  </div>

                                    {/* TA Panel */}
                  <div className="w-80 border-l border-gray-200 bg-gray-50">
                    <div className="p-6">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="text-lg font-semibold">TA Assignments</h3>
                        <Button 
                          onClick={handleOpenAssignModal}
                          className="bg-orange-600 hover:bg-orange-700 text-white text-sm px-3 py-1"
                        >
                          Assign TA
                        </Button>
                      </div>
                      {courseDetails.taList && courseDetails.taList.length > 0 ? (
                        <div className="space-y-3">
                          {courseDetails.taList.map((ta: any, index: number) => (
                            <div
                              key={index}
                              className="bg-white p-4 rounded-lg border hover:shadow-md transition-shadow"
                            >
                              <div className="flex justify-between items-start">
                                <div 
                                  className="flex-1 cursor-pointer"
                                  onClick={() => setViewingTA(index)}
                                >
                                  <div className="font-medium text-sm">{ta.name}</div>
                                  {ta.email && (
                                    <div className="text-xs text-gray-500">{ta.email}</div>
                                  )}
                                  <div className="text-xs text-gray-600 mt-1">
                                    <div>Phone: {ta.phone || 'Not provided'}</div>
                                    <div>Verified: <span className={ta.isVerified ? 'text-green-600' : 'text-red-600'}>{ta.isVerified ? 'Yes' : 'No'}</span></div>
                                    <div>Member: {ta.memberDuration}</div>
                                    <div>Hours Assigned: {ta.hoursAssigned}</div>
                                    <div>Status: {ta.status}</div>
                                    {(ta.cvUrl || ta.coverLetter) && (
                                      <div className="mt-1">
                                        <div className="text-xs text-gray-500">Materials:</div>
                                        <div className="flex gap-1 mt-1">
                                          {ta.cvUrl && (
                                            <span className="px-1 py-0.5 bg-green-100 text-green-800 text-xs rounded">
                                              CV
                                            </span>
                                          )}
                                          {ta.coverLetter && (
                                            <span className="px-1 py-0.5 bg-blue-100 text-blue-800 text-xs rounded">
                                              CL
                                            </span>
                                          )}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRemoveTA(ta);
                                  }}
                                  className="ml-2 px-2 py-1 text-xs bg-red-500 text-white rounded hover:bg-red-600 transition-colors"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8">
                          <p className="text-gray-500 text-sm mb-4">No TAs assigned yet</p>
                          <Button 
                            onClick={handleOpenAssignModal}
                            className="bg-orange-600 hover:bg-orange-700 text-white"
                          >
                            Assign First TA
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-center p-12">
                  <p className="text-gray-600">Failed to load course details</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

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