'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Sidebar from '@/components/ui/sidebar';
import ProfileIcon from '@/components/ProfileButton';
import TARequestForm from '@/components/instructor/TARequestForm';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { 
  Loader2, 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Users, 
  BookOpen,
  RefreshCw,
  AlertTriangle
} from 'lucide-react';

interface InstructorStats {
  totalCourses: number;
  activeCourses: number;
  draftRequests: number;
  pendingRequests: number;
  filledRequests: number;
  cancelledRequests: number;
}

export default function InstructorDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<InstructorStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    if (!userData?.roles?.includes("instructor")) {
      router.push("/login");
      return;
    }
    setUser(userData);
    setLoading(false);
  }, [router]);

  const loadStats = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('Authentication token not found');
        return;
      }
      // Load instructor's course offerings
      const offeringsResponse = await fetch('/api/instructor/offerings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      // Load instructor's TA requests
      const requestsResponse = await fetch('/api/instructor/ta-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });
      if (offeringsResponse.ok && requestsResponse.ok) {
        const offerings = await offeringsResponse.json();
        const requests = await requestsResponse.json();
        const stats: InstructorStats = {
          totalCourses: offerings.length,
          activeCourses: offerings.filter((off: any) => off.status === 'open').length,
          draftRequests: requests.filter((req: any) => req.status === 'draft' && !req.isDeleted).length,
          pendingRequests: requests.filter((req: any) => req.status === 'submitted' && !req.isDeleted).length,
          filledRequests: requests.filter((req: any) => req.status === 'filled' && !req.isDeleted).length,
          cancelledRequests: requests.filter((req: any) => req.status === 'cancelled' && !req.isDeleted).length,
        };
        setStats(stats);
        setError(null);
      } else {
        setError('Failed to load instructor data');
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      setError('Network error while loading data');
    }
  };

  useEffect(() => {
    if (!loading && user) {
      loadStats();
    }
  }, [loading, user]);

  // Callback function to refresh stats when requests change
  const handleRequestsChange = () => {
    loadStats();
  };

  if (loading) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50 overflow-auto">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4 text-blue-600" />
            <p className="text-gray-600">Loading instructor dashboard...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen overflow-hidden">
        <Sidebar />
        <div className="flex-1 flex flex-col overflow-auto">
          <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center">
            <h1 className="text-2xl font-bold">Instructor Dashboard</h1>
            <ProfileIcon />
          </header>
          <main className="flex-1 p-6 flex items-center justify-center">
            <Card className="max-w-md">
              <CardHeader>
                <CardTitle className="flex items-center text-red-600">
                  <AlertTriangle className="w-5 h-5 mr-2" />
                  Error Loading Dashboard
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">{error}</p>
                <Button onClick={loadStats} className="w-full">
                  <RefreshCw className="w-4 h-4 mr-2" />
                  Retry
                </Button>
              </CardContent>
            </Card>
          </main>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <header className="bg-white border-b border-[#dfdfdf] p-4 flex justify-between items-center flex-shrink-0">
          <h1 className="text-2xl font-bold"> TA Requests </h1>
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={loadStats}
              className="flex items-center"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </Button>
            <ProfileIcon />
          </div>
        </header>
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Quick Stats Overview */}
            {stats && (
              <div className="mb-6">
                <h2 className="text-lg font-semibold mb-4">Overview</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <BookOpen className="h-8 w-8 text-blue-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Active Courses</p>
                          <p className="text-2xl font-bold text-gray-900">{stats.activeCourses}</p>
                          <p className="text-xs text-gray-500">of {stats.totalCourses} total</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card>
                    <CardContent className="p-4">
                      <div className="flex items-center">
                        <Clock className="h-8 w-8 text-yellow-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Draft Requests</p>
                          <p className="text-2xl font-bold text-gray-900">{stats.draftRequests}</p>
                          <p className="text-xs text-gray-500">pending submission</p>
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
                        <AlertTriangle className="h-8 w-8 text-red-600" />
                        <div className="ml-3">
                          <p className="text-sm font-medium text-gray-600">Cancelled</p>
                          <p className="text-2xl font-bold text-gray-900">{stats.cancelledRequests}</p>
                          <p className="text-xs text-gray-500">requests cancelled</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            )}

            {/* Alerts */}
            <div className="mb-6 space-y-4">
              {stats && stats.activeCourses === 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>No Active Courses:</strong> You don't have any course offerings that are currently open for TA requests. 
                    Contact your department administrator if you need to open a course for TA requests.
                  </AlertDescription>
                </Alert>
              )}
              
              {stats && stats.draftRequests > 0 && (
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Draft Requests:</strong> You have {stats.draftRequests} draft TA request{stats.draftRequests > 1 ? 's' : ''} that need{stats.draftRequests === 1 ? 's' : ''} to be submitted.
                  </AlertDescription>
                </Alert>
              )}
            </div>

            {/* TA Request Management */}
            <TARequestForm onRequestsChange={handleRequestsChange} />
          </div>
        </main>
      </div>
    </div>
  );
}
