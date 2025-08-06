'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import Sidebar from '@/components/ui/sidebar';
import ProfileButton from '@/components/ProfileButton';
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
  AlertTriangle,
  GraduationCap,
  FileText,
  CheckSquare
} from 'lucide-react';
import { NotificationsButton } from "@/components/NotificationsButton";

interface InstructorStats {
  totalCourses: number;
  activeCourses: number;
  draftRequests: number;
  pendingRequests: number;
  filledRequests: number;
  cancelledRequests: number;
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
              <h2 className="text-2xl font-bold mb-2">Instructor Dashboard</h2>
              <p className="text-blue-100">Preparing your workspace...</p>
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

          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.6 }}
            className="flex items-center justify-center space-x-3"
          >
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 1, repeat: Infinity, ease: "linear", delay: 0.4 }}
            >
              <CheckSquare className="w-5 h-5 text-purple-600" />
            </motion.div>
            <span className="text-gray-700">Setting up your dashboard...</span>
          </motion.div>
        </div>

        {/* Progress Bar */}
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: "100%" }}
          transition={{ duration: 2, ease: "easeInOut" }}
          className="mt-8 h-2 bg-blue-200 rounded-full overflow-hidden"
        >
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 2, ease: "easeInOut" }}
            className="h-full bg-gradient-to-r from-blue-500 to-indigo-600"
          />
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-4 text-sm text-gray-600"
        >
          Almost ready...
        </motion.p>
      </div>
    </div>
  </div>
);

export default function InstructorDashboard() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<InstructorStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    console.log('=== INSTRUCTOR PAGE INITIALIZATION ===');
    console.log('Current sessionStorage:', {
      hasVisitedInstructor: sessionStorage.getItem('hasVisitedInstructor'),
      hasVisitedDashboard: sessionStorage.getItem('hasVisitedDashboard')
    });

    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    console.log('User data:', userData);

    if (!userData?.roles?.includes("instructor")) {
      console.log('User is not an instructor, redirecting to login');
      router.push("/login");
      return;
    }

    console.log('User is instructor, setting user and loading...');
    setUser(userData);

    // Force clear session storage on first load after login to ensure animation shows
    const hasVisitedInstructor = sessionStorage.getItem('hasVisitedInstructor');
    console.log('Has visited instructor before:', hasVisitedInstructor);

    // If this is the first time loading the page after login, show animation
    if (hasVisitedInstructor !== 'true') {
      console.log('First visit - showing full animation');
      setTimeout(() => {
        console.log('Setting session storage to true after animation starts');
        sessionStorage.setItem('hasVisitedInstructor', 'true');
      }, 1000); // Set session storage after 1 second, not immediately

      setTimeout(() => {
        console.log('Minimum loading time complete, setting loading to false');
        setLoading(false);
      }, 3000); // 3 seconds minimum loading time
    } else {
      // Fast load for subsequent visits
      console.log('Subsequent visit - fast loading');
      setLoading(false);
    }

    // Check for term reminders when instructor dashboard loads
    const checkTermReminders = async () => {
      try {
        console.log('🔔 Checking term reminders for instructor dashboard...');
        const token = localStorage.getItem('token');
        if (token) {
          const response = await fetch('/api/notifications/check-term-reminders', {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({ userId: userData.id }),
          });

          if (response.ok) {
            const result = await response.json();
            console.log('✅ Term reminders checked:', result);
          } else {
            console.warn('⚠️ Could not check term reminders');
          }
        }
      } catch (error) {
        console.error('❌ Error checking term reminders:', error);
      }
    };

    // Check term reminders after a short delay to ensure user is loaded
    setTimeout(checkTermReminders, 2000);
  }, [router]);

  const loadStats = async () => {
    try {
      console.log('loadStats: Starting...');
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

  // Callback function to refresh stats when requests change
  const handleRequestsChange = () => {
    loadStats();
  };

  console.log('Current state:', { loading, user: !!user, stats: !!stats, error, statsLoading });

  if (loading) {
    console.log('Rendering loading animation...');
    return <InstructorLoadingAnimation />;
  }

  console.log('Rendering main instructor page...');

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
              disabled={statsLoading}
              className="flex items-center"
            >
              <RefreshCw className={`w-4 h-4 mr-2 ${statsLoading ? 'animate-spin' : ''}`} />
              {statsLoading ? 'Loading...' : 'Refresh'}
            </Button>
            <NotificationsButton />
            <ProfileButton />
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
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

            {/* TA Request Management */}
            <TARequestForm onRequestsChange={handleRequestsChange} />
          </div>
        </main>
      </div>
    </div>
  );
}
