'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Users, 
  BookOpen,
  RefreshCw,
  AlertTriangle,
  GraduationCap,
  FileText,
  CheckSquare,
  Calendar,
  Eye,
  Edit,
  X,
  Trash2
} from 'lucide-react';

interface InstructorStats {
  totalCourses: number;
  activeCourses: number;
  draftRequests: number;
  pendingRequests: number;
  filledRequests: number;
  cancelledRequests: number;
}

interface CourseOffering {
  id: string;
  section: string;
  seats: number;
  status: 'draft' | 'open' | 'closed' | 'archived';
  startDate: string | null;
  endDate: string | null;
  syllabusUrl: string | null;
  createdAt: string;
  updatedAt: string;
  course: {
    id: string;
    subject: string;
    number: string;
    title: string;
    description: string | null;
  };
  term: {
    id: string;
    code: string;
    name: string;
    startDate: string;
    endDate: string;
  };
}

interface TARequest {
  id: string;
  offeringId: string;
  status: 'draft' | 'submitted' | 'partially_filled' | 'filled' | 'cancelled';
  numberOfTAs: number;
  totalHours: number;
  requiredSkills: string[] | null;
  requestedAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
}

// Animated Loading Component
const InstructorLoadingAnimation = () => (
  <div className="flex h-screen overflow-hidden">
    <Sidebar />
    <div className="flex-1 flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 overflow-auto">
      <div className="text-center max-w-md">
        {/* Animated Icon */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="mb-8"
        >
          <div className="relative">
            <motion.div
              animate={{ 
                rotate: 360,
                scale: [1, 1.1, 1]
              }}
              transition={{ 
                rotate: { duration: 3, repeat: Infinity, ease: "linear" },
                scale: { duration: 2, repeat: Infinity, ease: "easeInOut" }
              }}
              className="absolute inset-0 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full blur-xl opacity-30"
            />
            <div className="relative bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-8 rounded-2xl shadow-2xl">
              <GraduationCap className="w-16 h-16 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">TA Request History</h2>
              <p className="text-blue-100">Loading your request history...</p>
            </div>
          </div>
        </motion.div>

        {/* Loading Steps */}
        <div className="space-y-4">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
            >
              <BookOpen className="w-5 h-5 text-blue-600" />
            </motion.div>
            <span className="text-gray-700">Loading your courses...</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.2 }}
            >
              <FileText className="w-5 h-5 text-indigo-600" />
            </motion.div>
            <span className="text-gray-700">Fetching TA requests...</span>
          </motion.div>
        </div>
      </div>
    </div>
  </div>
);

export default function InstructorHistoryPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<InstructorStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [courseOfferings, setCourseOfferings] = useState<CourseOffering[]>([]);
  const [existingRequests, setExistingRequests] = useState<TARequest[]>([]);
  const [showRequestDetails, setShowRequestDetails] = useState<string | null>(null);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [requestToDelete, setRequestToDelete] = useState<TARequest | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("instructor") && !userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setLoading(false);
  }, [router]);

  const loadStats = async () => {
    try {
      setStatsLoading(true);
      setError(null);
      
      const token = localStorage.getItem('token');
      if (!token) {
        console.log('No token found');
        setError('Authentication token not found');
        return;
      }

      console.log('Loading instructor stats...');
      
      // Load instructor's course offerings
      const offeringsResponse = await fetch('/api/instructor/offerings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Offerings response:', offeringsResponse.status);
      
      // Load instructor's TA requests
      const requestsResponse = await fetch('/api/instructor/ta-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      
      console.log('Requests response:', requestsResponse.status);
      
      if (offeringsResponse.ok && requestsResponse.ok) {
        const offerings = await offeringsResponse.json();
        const requests = await requestsResponse.json();
        
        console.log('Offerings:', offerings);
        console.log('Requests:', requests);
        
        setCourseOfferings(offerings);
        setExistingRequests(requests);
        
        const stats: InstructorStats = {
          totalCourses: offerings.length,
          activeCourses: offerings.filter((off: any) => off.status === 'open').length,
          draftRequests: requests.filter((req: any) => req.status === 'draft' && !req.isDeleted).length,
          pendingRequests: requests.filter((req: any) => req.status === 'submitted' && !req.isDeleted).length,
          filledRequests: requests.filter((req: any) => req.status === 'filled' && !req.isDeleted).length,
          cancelledRequests: requests.filter((req: any) => req.status === 'cancelled' && !req.isDeleted).length,
        };
        
        console.log('Calculated stats:', stats);
        setStats(stats);
        setError(null);
      } else {
        console.error('API responses not ok:', { offerings: offeringsResponse.status, requests: requestsResponse.status });
        setError('Failed to load instructor data');
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      setError('Network error while loading data');
    } finally {
      setStatsLoading(false);
    }
  };

  useEffect(() => {
    if (!loading && user) {
      console.log('Loading stats after initial load...');
      loadStats();
    }
  }, [loading, user]);

  console.log('Current state:', { loading, user: !!user, stats: !!stats, error, statsLoading });

  if (loading) {
    console.log('Rendering loading animation...');
    return <InstructorLoadingAnimation />;
  }

  console.log('Rendering main instructor history page...');

  const getStatusBadge = (status: TARequest['status']) => {
    switch (status) {
      case 'draft':
        return <Badge variant="secondary">DRAFT</Badge>;
      case 'submitted':
        return <Badge variant="default">SUBMITTED</Badge>;
      case 'partially_filled':
        return <Badge variant="outline" className="text-yellow-700 border-yellow-700">PARTIALLY FILLED</Badge>;
      case 'filled':
        return <Badge variant="outline" className="text-green-700 border-green-700">FILLED</Badge>;
      case 'cancelled':
        return <Badge variant="destructive">CANCELLED</Badge>;
      default:
        return <Badge variant="secondary">{status.toUpperCase()}</Badge>;
    }
  };

  const canEditRequest = (request: TARequest) => {
    return false; // No editing on history page
  };

  const canCancelRequest = (request: TARequest) => {
    return false; // No canceling on history page
  };

  const handleDeleteRequest = async (request: TARequest) => {
    setRequestToDelete(request);
    setDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (!requestToDelete) return;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/instructor/ta-requests/${requestToDelete.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (response.ok) {
        // Remove the request from the local state
        setExistingRequests(prev => prev.filter(req => req.id !== requestToDelete.id));
        
        // Update stats
        loadStats();
        
        toast({
          title: "Success",
          description: "TA request deleted successfully",
        });
      } else {
        const error = await response.json();
        toast({
          title: "Delete Error",
          description: error.error || "Failed to delete request",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error deleting request:', error);
      toast({
        title: "Network Error",
        description: "Failed to delete request. Please try again.",
        variant: "destructive",
      });
    } finally {
      setDeleteModalOpen(false);
      setRequestToDelete(null);
    }
  };

  const getRequestActions = (request: TARequest) => {
    const actions = [];
    
    // Only show delete button for submitted requests
    if (request.status === 'submitted' || request.status === 'partially_filled' || request.status === 'filled') {
      actions.push(
        <Button
          key="delete"
          size="sm"
          variant="destructive"
          onClick={() => handleDeleteRequest(request)}
        >
          <Trash2 className="w-4 h-4 mr-1" />
          Delete
        </Button>
      );
    }
    
    return actions;
  };

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <UpdateHeader 
          heading="TA Request History"
          subheading="View your TA request overview and history"
        />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Refresh Button */}
            <div className="flex justify-end mb-6">
              <Button
                variant="outline"
                size="sm"
                onClick={loadStats}
                disabled={statsLoading}
                className="flex items-center"
              >
                <RefreshCw className={`w-4 h-4 mr-2 ${statsLoading ? 'animate-spin' : ''}`} />
                {statsLoading ? 'Loading...' : 'Refresh'}
              </Button>
            </div>
            
            {/* Error Display */}
            {error && (
              <div className="mb-6">
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Error:</strong> {error}
                    <Button 
                      onClick={loadStats} 
                      variant="outline" 
                      size="sm" 
                      className="ml-2"
                      disabled={statsLoading}
                    >
                      Retry
                    </Button>
                  </AlertDescription>
                </Alert>
              </div>
            )}

            {/* Quick Stats Overview */}
            {stats && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <Users className="h-8 w-8 text-purple-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Total Requests</p>
                          <p className="text-2xl font-bold text-gray-900">
                            {stats.draftRequests + stats.pendingRequests + stats.filledRequests + stats.cancelledRequests}
                          </p>
                          <p className="text-xs text-gray-500">all time</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <AlertCircle className="h-8 w-8 text-blue-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                          <p className="text-2xl font-bold text-gray-900">{stats.pendingRequests}</p>
                          <p className="text-xs text-gray-500">under review</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <CheckCircle className="h-8 w-8 text-green-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Filled Requests</p>
                          <p className="text-2xl font-bold text-gray-900">{stats.filledRequests}</p>
                          <p className="text-xs text-gray-500">successfully completed</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  

                </div>
              </div>
            )}

            {/* Loading State for Stats */}
            {statsLoading && !stats && (
              <div className="mb-6">
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-center">
                      <Loader2 className="h-6 w-6 animate-spin mr-3 text-blue-600" />
                      <span className="text-gray-600">Loading instructor statistics...</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Alerts */}
            {stats && (
              <div className="mb-6 space-y-4">
                {stats.activeCourses === 0 && (
                  <Alert>
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      <strong>No Active Courses:</strong> You don't have any course offerings that are currently open for TA requests. 
                      Contact your department administrator if you need to open a course for TA requests.
                    </AlertDescription>
                  </Alert>
                )}
                
                {stats.draftRequests > 0 && (
                  <Alert>
                    <Clock className="h-4 w-4" />
                    <AlertDescription>
                      <strong>Draft Requests:</strong> You have {stats.draftRequests} draft TA request{stats.draftRequests > 1 ? 's' : ''} that need{stats.draftRequests === 1 ? 's' : ''} to be submitted.
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            )}

            {/* Existing Requests Overview */}
            {existingRequests.filter(req => !req.isDeleted).length > 0 && (
              <div className="mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Your TA Requests</CardTitle>
                    <CardDescription>
                      Track the status of your current TA requests
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {existingRequests
                        .filter(req => !req.isDeleted)
                        .map((request) => {
                          const offering = courseOfferings.find(off => off.id === request.offeringId);
                          return (
                            <div key={request.id} className="border rounded-lg p-4">
                              <div className="flex items-center justify-between mb-3">
                                <div className="flex-1">
                                  <div className="font-medium text-lg">
                                    {offering ? `${offering.course.subject} ${offering.course.number} - ${offering.course.title}` : 'Unknown Course'}
                                  </div>
                                  <div className="text-sm text-gray-600 flex items-center gap-4 mt-1">
                                    <span className="flex items-center">
                                      <Calendar className="w-4 h-4 mr-1" />
                                      {offering?.term.code}
                                    </span>
                                    <span className="flex items-center">
                                      <Users className="w-4 h-4 mr-1" />
                                      {request.numberOfTAs} TA(s) • {request.totalHours} hours
                                    </span>
                                    <span className="text-gray-500">
                                      {new Date(request.requestedAt).toLocaleDateString()}
                                    </span>
                                  </div>
                                </div>
                                <div className="flex items-center space-x-2">
                                  {getStatusBadge(request.status)}
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    onClick={() => setShowRequestDetails(showRequestDetails === request.id ? null : request.id)}
                                  >
                                    <Eye className="w-4 h-4" />
                                  </Button>
                                </div>
                              </div>
                              
                              {showRequestDetails === request.id && (
                                <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                      <strong>Required Skills:</strong>
                                      <div className="flex flex-wrap gap-1 mt-1">
                                        {request.requiredSkills?.map((skill, index) => (
                                          <Badge key={index} variant="secondary">{skill}</Badge>
                                        )) || <span className="text-gray-500">None specified</span>}
                                      </div>
                                    </div>
                                    <div>
                                      <strong>Last Updated:</strong> {new Date(request.updatedAt).toLocaleString()}
                                    </div>
                                  </div>
                                </div>
                              )}
                              
                              <div className="flex items-center justify-between mt-3 pt-3 border-t">
                                <div className="flex space-x-2">
                                  {getRequestActions(request)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Navigation to Create New Request */}
            <div className="mt-6">
              <Card>
                <CardContent className="p-6">
                  <div className="text-center">
                    <h3 className="text-lg font-semibold mb-2">Create New TA Request</h3>
                    <p className="text-gray-600 mb-4">Ready to request teaching assistants for your courses?</p>
                    <Button 
                      onClick={() => router.push('/instructor')}
                      className="bg-blue-600 hover:bg-blue-700"
                    >
                      Go to TA Request Form
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* Delete Confirmation Modal */}
          {deleteModalOpen && requestToDelete && (
            <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-lg p-6 max-w-md w-full">
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-red-100 rounded-full">
                    <Trash2 className="w-6 h-6 text-red-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900">Delete TA Request</h3>
                </div>
                
                <p className="text-gray-600 mb-6">
                  Are you sure you want to delete this TA request? This action cannot be undone.
                </p>
                
                <div className="flex gap-3 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setDeleteModalOpen(false);
                      setRequestToDelete(null);
                    }}
                  >
                    Cancel
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={confirmDelete}
                  >
                    Delete Request
                  </Button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
} 