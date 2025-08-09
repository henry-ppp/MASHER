"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Calendar, Search, Clock, Users, BookOpen } from "lucide-react";
import Sidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import HistoricalInstructorAssignments from '@/components/admin/sections/HistoricalInstructorAssignments';
import HistoricalCourseHierarchy from '@/components/admin/sections/HistoricalCourseHierarchy';

interface Term {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  applicationDeadline?: string;
}

interface EndedSessionsProps {
  className?: string;
}

export default function EndedSessionsPage() {
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [endedSessions, setEndedSessions] = useState<Term[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const userData = JSON.parse(localStorage.getItem("user") || "{}");
    console.log("Ended Sessions page - User data:", userData);
    console.log("Ended Sessions page - User roles:", userData?.roles);
    
    if (!userData?.roles?.includes("admin") && !userData?.roles?.includes("super_admin")) {
      console.log("Ended Sessions page - User not authorized, redirecting to login");
      router.push("/login");
      return;
    }
    console.log("Ended Sessions page - User authorized, setting user");
    setUser(userData);
    setLoading(false);
    fetchEndedSessions();
  }, [router]);

  const fetchEndedSessions = async () => {
    setIsLoadingSessions(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/terms/ended', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setEndedSessions(data.terms || []);
      } else {
        console.error('Failed to fetch ended sessions');
      }
    } catch (error) {
      console.error('Error fetching ended sessions:', error);
    } finally {
      setIsLoadingSessions(false);
    }
  };

  const filteredSessions = endedSessions.filter(session =>
    session.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    session.code.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getDaysSinceEnd = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = now.getTime() - end.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getSessionStatus = (endDate: string) => {
    const daysSinceEnd = getDaysSinceEnd(endDate);
    if (daysSinceEnd <= 30) {
      return { status: 'Recently Ended', color: 'bg-yellow-100 text-yellow-800' };
    } else if (daysSinceEnd <= 90) {
      return { status: 'Ended', color: 'bg-blue-100 text-blue-800' };
    } else {
      return { status: 'Long Ended', color: 'bg-gray-100 text-gray-800' };
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center bg-gray-50">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading ended sessions...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <UpdateHeader 
          heading="Ended Sessions"
          subheading="View all completed academic terms and sessions"
        />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Ended Sessions</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{endedSessions.length}</div>
                  <p className="text-xs text-muted-foreground">
                    All completed terms
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Recently Ended</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {endedSessions.filter(s => getDaysSinceEnd(s.endDate) <= 30).length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Last 30 days
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">This Year</CardTitle>
                  <BookOpen className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {endedSessions.filter(s => {
                      const endDate = new Date(s.endDate);
                      const currentYear = new Date().getFullYear();
                      return endDate.getFullYear() === currentYear;
                    }).length}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {new Date().getFullYear()}
                  </p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Oldest Session</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {endedSessions.length > 0 ? 
                      Math.max(...endedSessions.map(s => getDaysSinceEnd(s.endDate))) : 0
                    }
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Days since oldest
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Search and Filters */}
            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Search className="h-5 w-5" />
                  Search Ended Sessions
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex gap-4">
                  <div className="flex-1">
                    <Input
                      placeholder="Search by session name or code..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full"
                    />
                  </div>
                  <Button 
                    onClick={fetchEndedSessions}
                    disabled={isLoadingSessions}
                    variant="outline"
                  >
                    {isLoadingSessions ? 'Refreshing...' : 'Refresh'}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Sessions Table */}
            <Card>
              <CardHeader>
                <CardTitle>Ended Sessions ({filteredSessions.length})</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoadingSessions ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
                    <span className="ml-3 text-gray-600">Loading ended sessions...</span>
                  </div>
                ) : filteredSessions.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                    <p className="text-lg font-medium">No ended sessions found</p>
                    <p className="text-sm">There are no completed sessions to display.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Session Code</TableHead>
                          <TableHead>Session Name</TableHead>
                          <TableHead>Start Date</TableHead>
                          <TableHead>End Date</TableHead>
                          <TableHead>Days Since End</TableHead>
                          <TableHead>Status</TableHead>
                          <TableHead>Application Deadline</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {filteredSessions.map((session) => {
                          const status = getSessionStatus(session.endDate);
                          const daysSinceEnd = getDaysSinceEnd(session.endDate);
                          
                          return (
                            <TableRow key={session.id}>
                              <TableCell className="font-medium">
                                <Badge variant="outline" className="font-mono">
                                  {session.code}
                                </Badge>
                              </TableCell>
                              <TableCell>{session.name}</TableCell>
                              <TableCell>{formatDate(session.startDate)}</TableCell>
                              <TableCell>{formatDate(session.endDate)}</TableCell>
                              <TableCell>
                                <span className="text-sm text-gray-600">
                                  {daysSinceEnd} days
                                </span>
                              </TableCell>
                              <TableCell>
                                <Badge className={status.color}>
                                  {status.status}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                {session.applicationDeadline ? (
                                  formatDate(session.applicationDeadline)
                                ) : (
                                  <span className="text-gray-400">Not set</span>
                                )}
                              </TableCell>
                            </TableRow>
                          );
                        })}
                      </TableBody>
                    </Table>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Historical Course Hierarchy */}
            <div className="mt-8">
              <HistoricalCourseHierarchy />
            </div>

            {/* Historical Instructor Assignments */}
            <div className="mt-8">
              <HistoricalInstructorAssignments />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
} 