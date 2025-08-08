"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import { 
  Users, 
  FileText, 
  CheckCircle, 
  XCircle,
  Eye,
  UserCheck,
  UserX
} from 'lucide-react';

interface TARequest {
  id: string;
  courseCode: string;
  courseTitle: string;
  instructor: string;
  requestedTAs: number;
  hoursPerWeek: number;
  status: 'draft' | 'submitted' | 'partially_filled' | 'filled' | 'cancelled';
  submittedAt: string;
  priority: 'high' | 'medium' | 'low';
}

interface StudentApplication {
  id: string;
  studentName: string;
  studentNumber: string;
  email: string;
  program: string;
  gpa: number;
  percentage: number;
  programLevel: string;
  yearStanding: string;
  department: string;
  status: 'pending' | 'interview' | 'offered' | 'rejected' | 'withdrawn';
  appliedAt: string;
  preferredCourses: string[];
  preferredDomains: string[];
  preferredTerms: string[];
  coursePriorities: string[];
  experience: string;
  skills: string[];
  qualifications: string[];
  relevantCourses: string[];
  teachingExperience: string;
  // Allocation information - now an array of all allocations
  allocations: Array<{
    allocationId: string;
    allocationStatus: string;
    assignedHours: number;
    dutyName: string;
    courseCode: string;
    courseName: string;
    sectionCode: string;
    termCode: string;
  }>;
}

export default function TAReviewPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'requests' | 'applications'>('requests');
  const [taRequests, setTaRequests] = useState<TARequest[]>([]);
  const [studentApplications, setStudentApplications] = useState<StudentApplication[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
  
  // Modal states
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showApplicationModal, setShowApplicationModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<TARequest | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<StudentApplication | null>(null);

  // Check authorization
  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("ta_scheduler") && !userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setLoading(false);
  }, [router]);

  // Fetch TA requests
  const fetchTARequests = async () => {
    setLoadingRequests(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/ta-review/requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch TA requests');
      }

      const data = await response.json();
      setTaRequests(data);
    } catch (error) {
      console.error('Error fetching TA requests:', error);
    } finally {
      setLoadingRequests(false);
    }
  };

  // Fetch student applications
  const fetchStudentApplications = async () => {
    setLoadingApplications(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/ta-review/applications', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch student applications');
      }

      const data = await response.json();
      setStudentApplications(data);
    } catch (error) {
      console.error('Error fetching student applications:', error);
    } finally {
      setLoadingApplications(false);
    }
  };

  // Load data when component mounts
  useEffect(() => {
    if (!loading) {
      fetchTARequests();
      fetchStudentApplications();
    }
  }, [loading]);

  // View request details
  const viewRequestDetails = (request: TARequest) => {
    setSelectedRequest(request);
    setShowRequestModal(true);
  };

  // View application details
  const viewApplicationDetails = (application: StudentApplication) => {
    setSelectedApplication(application);
    setShowApplicationModal(true);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'submitted':
        return <FileText className="w-4 h-4 text-blue-600" />;
      case 'filled':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <FileText className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'submitted':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'filled':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'offered':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading TA Review...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-50 text-gray-800">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <UpdateHeader 
          heading="TA Review"
          subheading="Review and manage TA requests and applications"
        />
        <main className="p-8">
          {/* Tab Navigation */}
          <div className="mb-6">
            <div className="border-b border-gray-200">
              <nav className="-mb-px flex space-x-8">
                <button
                  onClick={() => setActiveTab('requests')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'requests'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    TA Requests ({taRequests.length})
                  </div>
                </button>
                <button
                  onClick={() => setActiveTab('applications')}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    activeTab === 'applications'
                      ? 'border-orange-500 text-orange-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4" />
                    Student Applications ({studentApplications.length})
                  </div>
                </button>
              </nav>
            </div>
          </div>

          {/* Content */}
          {activeTab === 'requests' ? (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 max-w-[1400px] mx-auto">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Instructor TA Requests</h2>
                  <p className="text-sm text-gray-600 mt-1">Review and manage instructor-submitted TA needs</p>
                </div>
                <div className="overflow-x-auto">
                  {loadingRequests ? (
                    <div className="p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading TA requests...</p>
                    </div>
                  ) : taRequests.length === 0 ? (
                    <div className="p-8 text-center">
                      <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No TA requests found</p>
                    </div>
                  ) : (
                    <table className="w-full divide-y divide-gray-200 table-fixed">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[220px]">
                            Course
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[160px]">
                            Instructor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[120px]">
                            Request
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[100px]">
                            Priority
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[140px]">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[100px]">
                            Submitted
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[80px]">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {taRequests.map((request) => (
                          <tr key={request.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="max-w-[200px]">
                                <div className="text-sm font-medium text-gray-900 truncate">{request.courseCode}</div>
                                <div className="text-sm text-gray-500 truncate">{request.courseTitle}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 truncate max-w-[140px]">
                                {request.instructor}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">
                                <div>{request.requestedTAs} TA{request.requestedTAs !== 1 ? 's' : ''}</div>
                                <div className="text-gray-500">{request.hoursPerWeek} hrs/week</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(request.priority)}`}>
                                {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(request.status)}
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                                  {request.status.replace('_', ' ').charAt(0).toUpperCase() + request.status.replace('_', ' ').slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-500">
                                {new Date(request.submittedAt).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <button 
                                className="text-orange-600 hover:text-orange-900"
                                onClick={() => viewRequestDetails(request)}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 max-w-[1400px] mx-auto">
                <div className="px-6 py-4 border-b border-gray-200">
                  <h2 className="text-lg font-semibold text-gray-900">Student Applications</h2>
                  <p className="text-sm text-gray-600 mt-1">Review and manage student TA applications</p>
                </div>
                <div className="overflow-x-auto">
                  {loadingApplications ? (
                    <div className="p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-orange-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading student applications...</p>
                    </div>
                  ) : studentApplications.length === 0 ? (
                    <div className="p-8 text-center">
                      <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-600">No student applications found</p>
                    </div>
                  ) : (
                    <table className="w-full divide-y divide-gray-200 table-fixed">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[220px]">
                            Student
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[160px]">
                            Program
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[80px]">
                            GPA
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[200px]">
                            Preferred Courses
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[140px]">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[100px]">
                            Applied
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-[80px]">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {studentApplications.map((application) => (
                          <tr key={application.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4">
                              <div className="max-w-[200px]">
                                <div className="text-sm font-medium text-gray-900 truncate">{application.studentName}</div>
                                <div className="text-sm text-gray-500 truncate">{application.email}</div>
                                <div className="text-xs text-gray-400 truncate">#{application.studentNumber}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 truncate max-w-[140px]">
                                {application.program}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">{application.gpa}</div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">
                                {application.preferredCourses.slice(0, 2).join(', ')}
                                {application.preferredCourses.length > 2 && (
                                  <span className="text-gray-500"> +{application.preferredCourses.length - 2} more</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(application.status)}
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(application.status)}`}>
                                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-500">
                                {new Date(application.appliedAt).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <button 
                                className="text-orange-600 hover:text-orange-900"
                                onClick={() => viewApplicationDetails(application)}
                              >
                                <Eye className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>

      {/* TA Request Details Modal */}
      {showRequestModal && selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-semibold text-gray-900">TA Request Details</h2>
              <button 
                onClick={() => setShowRequestModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Course Code</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.courseCode}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Course Title</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.courseTitle}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Instructor</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.instructor}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Requested TAs</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.requestedTAs}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Hours Per Week</label>
                  <p className="mt-1 text-sm text-gray-900">{selectedRequest.hoursPerWeek}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Status</label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(selectedRequest.status)}`}>
                    {selectedRequest.status.replace('_', ' ').charAt(0).toUpperCase() + selectedRequest.status.replace('_', ' ').slice(1)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Priority</label>
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(selectedRequest.priority)}`}>
                    {selectedRequest.priority.charAt(0).toUpperCase() + selectedRequest.priority.slice(1)}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Submitted At</label>
                  <p className="mt-1 text-sm text-gray-900">{new Date(selectedRequest.submittedAt).toLocaleDateString()}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Student Application Details Modal */}
      {showApplicationModal && selectedApplication && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-semibold text-gray-900">Student Application Details</h2>
              <button 
                onClick={() => setShowApplicationModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>
            
            <div className="space-y-6">
              {/* Current Allocation (if status is offered) */}
              {selectedApplication.status === 'offered' && selectedApplication.allocations.length > 0 && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 className="text-lg font-medium text-green-900 mb-4">
                    Current Assignments ({selectedApplication.allocations.length})
                  </h3>
                  <div className="space-y-4">
                    {selectedApplication.allocations.map((allocation, index) => (
                      <div key={allocation.allocationId} className="bg-white border border-green-200 rounded-lg p-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-green-700">Course</label>
                            <p className="mt-1 text-sm text-green-900">
                              {allocation.courseCode} - {allocation.courseName}
                            </p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-green-700">Section</label>
                            <p className="mt-1 text-sm text-green-900">{allocation.sectionCode}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-green-700">Term</label>
                            <p className="mt-1 text-sm text-green-900">{allocation.termCode}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-green-700">Duty</label>
                            <p className="mt-1 text-sm text-green-900">{allocation.dutyName || 'General TA Duties'}</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-green-700">Assigned Hours</label>
                            <p className="mt-1 text-sm text-green-900">{allocation.assignedHours} hours/week</p>
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-green-700">Allocation Status</label>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                              {allocation.allocationStatus}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Basic Information */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Student Name</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.studentName}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Student Number</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.studentNumber}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Email</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.email}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Status</label>
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(selectedApplication.status)}`}>
                      {selectedApplication.status.charAt(0).toUpperCase() + selectedApplication.status.slice(1)}
                    </span>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Applied At</label>
                    <p className="mt-1 text-sm text-gray-900">{new Date(selectedApplication.appliedAt).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Academic Profile */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Academic Profile</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Program</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.program}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Department</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.department}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Program Level</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.programLevel}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Year Standing</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.yearStanding}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">GPA</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.gpa}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Percentage</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.percentage}%</p>
                  </div>
                </div>
              </div>

              {/* Course Preferences */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Course Preferences</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Courses</label>
                    {selectedApplication.preferredCourses.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.preferredCourses.map((course, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800 border border-blue-200">
                            {course}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No preferred courses specified</p>
                    )}
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Domains</label>
                    {selectedApplication.preferredDomains.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.preferredDomains.map((domain, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800 border border-green-200">
                            {domain}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No preferred domains specified</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Preferred Terms</label>
                    {selectedApplication.preferredTerms.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.preferredTerms.map((term, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 border border-purple-200">
                            {term}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No preferred terms specified</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Experience & Skills */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-4">Experience & Skills</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Skills</label>
                    {selectedApplication.skills.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.skills.map((skill, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 border border-yellow-200">
                            {skill}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No skills specified</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Qualifications</label>
                    {selectedApplication.qualifications.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.qualifications.map((qualification, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 border border-indigo-200">
                            {qualification}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No qualifications specified</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Relevant Courses</label>
                    {selectedApplication.relevantCourses.length > 0 ? (
                      <div className="flex flex-wrap gap-2">
                        {selectedApplication.relevantCourses.map((course, index) => (
                          <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-pink-100 text-pink-800 border border-pink-200">
                            {course}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500">No relevant courses specified</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Teaching Experience</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.teachingExperience}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Experience Summary</label>
                    <p className="mt-1 text-sm text-gray-900">{selectedApplication.experience}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 