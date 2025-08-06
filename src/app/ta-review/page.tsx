"use client";

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import AnalyticsSidebar from '@/components/ui/sidebar';
import Header from '@/components/Header';
import { 
  Users, 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle,
  Eye,
  UserCheck,
  UserX,
  Calendar,
  BookOpen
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
  status: 'pending' | 'interview' | 'offered' | 'rejected' | 'withdrawn';
  appliedAt: string;
  preferredCourses: string[];
  experience: string;
}

export default function TAReviewPage() {
  const [activeTab, setActiveTab] = useState<'requests' | 'applications'>('requests');
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [taRequests, setTaRequests] = useState<TARequest[]>([]);
  const [studentApplications, setStudentApplications] = useState<StudentApplication[]>([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [loadingApplications, setLoadingApplications] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState<string | null>(null);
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

  // Update TA request status
  const updateRequestStatus = async (requestId: string, status: string) => {
    setUpdatingStatus(requestId);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/ta-review/requests', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ requestId, status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update request status');
      }

      // Refresh the data
      await fetchTARequests();
    } catch (error) {
      console.error('Error updating request status:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  // Update application status
  const updateApplicationStatus = async (applicationId: string, status: string) => {
    setUpdatingStatus(applicationId);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/ta-review/applications', {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ applicationId, status }),
      });

      if (!response.ok) {
        throw new Error('Failed to update application status');
      }

      // Refresh the data
      await fetchStudentApplications();
    } catch (error) {
      console.error('Error updating application status:', error);
    } finally {
      setUpdatingStatus(null);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'offered':
      case 'filled':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'rejected':
      case 'cancelled':
        return <XCircle className="w-4 h-4 text-red-600" />;
      case 'interview':
        return <AlertCircle className="w-4 h-4 text-yellow-600" />;
      default:
        return <Clock className="w-4 h-4 text-blue-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'offered':
      case 'filled':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'interview':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-green-100 text-green-800 border-green-200';
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <AnalyticsSidebar />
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
      <AnalyticsSidebar />
      <div className="flex-1 flex flex-col">
        <Header />
        <main className="p-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">TA Review</h1>
            <p className="text-gray-600">Review instructor-submitted TA needs and manage student applications</p>
          </div>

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
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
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
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Course
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Instructor
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Request
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Priority
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Submitted
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {taRequests.map((request) => (
                          <tr key={request.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{request.courseCode}</div>
                                <div className="text-sm text-gray-500">{request.courseTitle}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {request.instructor}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                <div>{request.requestedTAs} TA{request.requestedTAs !== 1 ? 's' : ''}</div>
                                <div className="text-gray-500">{request.hoursPerWeek} hrs/week</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getPriorityColor(request.priority)}`}>
                                {request.priority.charAt(0).toUpperCase() + request.priority.slice(1)}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(request.status)}
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(request.status)}`}>
                                  {request.status.replace('_', ' ').charAt(0).toUpperCase() + request.status.replace('_', ' ').slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(request.submittedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center gap-2">
                                <button className="text-orange-600 hover:text-orange-900">
                                  <Eye className="w-4 h-4" />
                                </button>
                                {request.status === 'submitted' && (
                                  <>
                                    <button 
                                      className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                      disabled={updatingStatus === request.id}
                                      onClick={() => updateRequestStatus(request.id, 'filled')}
                                    >
                                      <CheckCircle className="w-4 h-4" />
                                    </button>
                                    <button 
                                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                      disabled={updatingStatus === request.id}
                                      onClick={() => updateRequestStatus(request.id, 'cancelled')}
                                    >
                                      <XCircle className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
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
              <div className="bg-white rounded-lg shadow-sm border border-gray-200">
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
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Student
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Program
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            GPA
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Preferred Courses
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Applied
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {studentApplications.map((application) => (
                          <tr key={application.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">{application.studentName}</div>
                                <div className="text-sm text-gray-500">{application.email}</div>
                                <div className="text-xs text-gray-400">#{application.studentNumber}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {application.program}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {application.gpa}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {application.preferredCourses.slice(0, 2).join(', ')}
                                {application.preferredCourses.length > 2 && (
                                  <span className="text-gray-500"> +{application.preferredCourses.length - 2} more</span>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center gap-2">
                                {getStatusIcon(application.status)}
                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(application.status)}`}>
                                  {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(application.appliedAt).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center gap-2">
                                <button className="text-orange-600 hover:text-orange-900">
                                  <Eye className="w-4 h-4" />
                                </button>
                                {application.status === 'pending' && (
                                  <>
                                    <button 
                                      className="text-green-600 hover:text-green-900 disabled:opacity-50"
                                      disabled={updatingStatus === application.id}
                                      onClick={() => updateApplicationStatus(application.id, 'offered')}
                                    >
                                      <UserCheck className="w-4 h-4" />
                                    </button>
                                    <button 
                                      className="text-red-600 hover:text-red-900 disabled:opacity-50"
                                      disabled={updatingStatus === application.id}
                                      onClick={() => updateApplicationStatus(application.id, 'rejected')}
                                    >
                                      <UserX className="w-4 h-4" />
                                    </button>
                                  </>
                                )}
                              </div>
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
    </div>
  );
} 