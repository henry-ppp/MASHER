'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronRight, Search, BookOpen, Calendar, Users, UserX, Grid, List, Filter, SortAsc, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface Instructor {
  id: string;
  ubcEmail: string;
  username: string;
  legalFirst: string;
  legalLast: string;
  preferredName?: string;
}

interface Course {
  id: string;
  subject: string;
  number: string;
  title: string;
}

interface Term {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
}

interface CourseOffering {
  id: string;
  courseId: string;
  termId: string;
  section: string;
  seats: number;
  status: string;
  startDate?: string;
  endDate?: string;
  course: Course;
  term: Term;
}

interface InstructorAssignment {
  instructorId: string;
  userId: string;
  courseOfferingId: string;
  instructorName: string;
  userEmail: string;
  username: string;
  userFirstName: string;
  userLastName: string;
  userPreferredName?: string;
  offeringSection: string;
  offeringSeats: number;
  offeringStatus: string;
  courseId: string;
  courseSubject: string;
  courseNumber: string;
  courseTitle: string;
  termId: string;
  termCode: string;
  termName: string;
}

interface CourseGroup {
  courseId: string;
  subject: string;
  number: string;
  title: string;
  offerings: (CourseOffering & { assignedInstructor?: InstructorAssignment })[];
}

export default function HistoricalInstructorAssignments() {
  const [courseGroups, setCourseGroups] = useState<CourseGroup[]>([]);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [sortBy, setSortBy] = useState<'course' | 'instructor' | 'term' | 'recent'>('recent');
  const [filterStatus, setFilterStatus] = useState<'all' | 'assigned' | 'unassigned'>('all');
  const [showAllItems, setShowAllItems] = useState(false);

  const fetchHistoricalData = async () => {
    try {
      setIsLoading(true);
      setError(null);

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('No authentication token found');
      }

      const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      };

      // Fetch historical instructor assignments data
      const response = await fetch('/api/admin/instructors/historical', { headers });

      if (!response.ok) {
        throw new Error('Failed to fetch historical data');
      }

      const data = await response.json();
      
      // Group the data by course
      const groupedData = groupOfferingsByCourse(data.offerings || [], data.assignments || []);
      setCourseGroups(groupedData);
    } catch (error) {
      console.error('Error fetching historical instructor assignments:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const groupOfferingsByCourse = (offerings: CourseOffering[], assignments: InstructorAssignment[]): CourseGroup[] => {
    const courseMap = new Map<string, CourseGroup>();

    // Process offerings
    offerings.forEach(offering => {
      const courseKey = offering.courseId;
      
      if (!courseMap.has(courseKey)) {
        courseMap.set(courseKey, {
          courseId: courseKey,
          subject: offering.course.subject,
          number: offering.course.number,
          title: offering.course.title,
          offerings: []
        });
      }

      const courseGroup = courseMap.get(courseKey)!;
      
      // Find if there's an assignment for this offering
      const assignment = assignments.find(a => a.courseOfferingId === offering.id);
      
      courseGroup.offerings.push({
        ...offering,
        assignedInstructor: assignment
      });
    });

    // Sort courses by whether they have offerings (courses with offerings first)
    return Array.from(courseMap.values()).sort((a, b) => {
      const aHasOfferings = a.offerings.length > 0;
      const bHasOfferings = b.offerings.length > 0;
      
      if (aHasOfferings && !bHasOfferings) return -1;
      if (!aHasOfferings && bHasOfferings) return 1;
      
      // If both have offerings or both don't have offerings, sort by subject and number
      if (a.subject !== b.subject) {
        return a.subject.localeCompare(b.subject);
      }
      return a.number.localeCompare(b.number);
    });
  };

  const toggleCourseExpansion = (courseId: string) => {
    const newExpanded = new Set(expandedCourses);
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId);
    } else {
      newExpanded.add(courseId);
    }
    setExpandedCourses(newExpanded);
  };

  const getDaysSinceEnd = (endDate: string) => {
    const end = new Date(endDate);
    const now = new Date();
    const diffTime = now.getTime() - end.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getTermStatus = (endDate: string) => {
    const daysSinceEnd = getDaysSinceEnd(endDate);
    if (daysSinceEnd <= 30) {
      return { status: 'Recently Ended', color: 'bg-yellow-100 text-yellow-800' };
    } else if (daysSinceEnd <= 90) {
      return { status: 'Ended', color: 'bg-blue-100 text-blue-800' };
    } else {
      return { status: 'Long Ended', color: 'bg-gray-100 text-gray-800' };
    }
  };

  const filteredCourseGroups = courseGroups
    .filter((courseGroup) => {
      // Search filter
      if (searchQuery.trim()) {
        const searchLower = searchQuery.toLowerCase();
        
        // Search in course info
        const courseMatch = 
          courseGroup.subject.toLowerCase().includes(searchLower) ||
          courseGroup.number.toLowerCase().includes(searchLower) ||
          courseGroup.title.toLowerCase().includes(searchLower) ||
          `${courseGroup.subject}${courseGroup.number}`.toLowerCase().includes(searchLower) ||
          `${courseGroup.subject} ${courseGroup.number}`.toLowerCase().includes(searchLower);

        if (courseMatch) return true;

        // Search in offerings
        const offeringMatch = courseGroup.offerings.some((offering) => {
          const offeringMatch = 
            offering.section.toLowerCase().includes(searchLower) ||
            offering.term.code.toLowerCase().includes(searchLower) ||
            offering.term.name.toLowerCase().includes(searchLower) ||
            offering.status.toLowerCase().includes(searchLower) ||
            offering.seats.toString().includes(searchLower) ||
            `section ${offering.section}`.toLowerCase().includes(searchLower);

          if (offeringMatch) return true;

          // Search in instructor info
          if (offering.assignedInstructor) {
            const instructorMatch = 
              offering.assignedInstructor.userFirstName.toLowerCase().includes(searchLower) ||
              offering.assignedInstructor.userLastName.toLowerCase().includes(searchLower) ||
              offering.assignedInstructor.userPreferredName?.toLowerCase().includes(searchLower) ||
              offering.assignedInstructor.userEmail.toLowerCase().includes(searchLower) ||
              offering.assignedInstructor.username.toLowerCase().includes(searchLower) ||
              `${offering.assignedInstructor.userFirstName} ${offering.assignedInstructor.userLastName}`.toLowerCase().includes(searchLower) ||
              `${offering.assignedInstructor.userPreferredName || offering.assignedInstructor.userFirstName} ${offering.assignedInstructor.userLastName}`.toLowerCase().includes(searchLower);

            return instructorMatch;
          }

          return false;
        });

        return offeringMatch;
      }

      // Status filter
      if (filterStatus !== 'all') {
        if (filterStatus === 'assigned') {
          return courseGroup.offerings.some(o => o.assignedInstructor);
        } else if (filterStatus === 'unassigned') {
          return courseGroup.offerings.some(o => !o.assignedInstructor);
        }
      }

      return true;
    })
    .sort((a, b) => {
      // Sort by specified criteria
      switch (sortBy) {
        case 'course':
          if (a.subject !== b.subject) {
            return a.subject.localeCompare(b.subject);
          }
          return a.number.localeCompare(b.number);
        
        case 'instructor':
          const aHasInstructors = a.offerings.some(o => o.assignedInstructor);
          const bHasInstructors = b.offerings.some(o => o.assignedInstructor);
          
          if (aHasInstructors && !bHasInstructors) return -1;
          if (!aHasInstructors && bHasInstructors) return 1;
          
          // If both have or don't have instructors, sort by course
          if (a.subject !== b.subject) {
            return a.subject.localeCompare(b.subject);
          }
          return a.number.localeCompare(b.number);
        
        case 'term':
          const aLatestTerm = a.offerings.length > 0 ? Math.max(...a.offerings.map(o => new Date(o.term.endDate).getTime())) : 0;
          const bLatestTerm = b.offerings.length > 0 ? Math.max(...b.offerings.map(o => new Date(o.term.endDate).getTime())) : 0;
          return bLatestTerm - aLatestTerm; // Most recent first
        
        case 'recent':
        default:
          // First, sort by whether courses have offerings (courses with offerings first)
          const aHasOfferings = a.offerings.length > 0;
          const bHasOfferings = b.offerings.length > 0;
          
          if (aHasOfferings && !bHasOfferings) return -1;
          if (!aHasOfferings && bHasOfferings) return 1;
          
          // If both have offerings or both don't have offerings, sort by subject and number
          if (a.subject !== b.subject) {
            return a.subject.localeCompare(b.subject);
          }
          return a.number.localeCompare(b.number);
      }
    });

  useEffect(() => {
    fetchHistoricalData();
  }, []);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Historical Instructor Assignments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-pink-600"></div>
            <span className="ml-3 text-gray-600">Loading historical data...</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            Historical Instructor Assignments
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
            <span className="block sm:inline">{error}</span>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BookOpen className="h-5 w-5" />
          Historical Instructor Assignments
        </CardTitle>
        <div className="text-sm text-gray-600 mt-2">
          View all past course offerings and their instructor assignments from ended sessions
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <BookOpen className="h-4 w-4 text-blue-600" />
                <div>
                  <div className="text-lg font-semibold">{courseGroups.length}</div>
                  <div className="text-xs text-gray-500">Total Courses</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-600" />
                <div>
                  <div className="text-lg font-semibold">{courseGroups.reduce((sum, cg) => sum + cg.offerings.length, 0)}</div>
                  <div className="text-xs text-gray-500">Total Offerings</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-600" />
                <div>
                  <div className="text-lg font-semibold">
                    {courseGroups.reduce((sum, cg) => sum + cg.offerings.filter(o => o.assignedInstructor).length, 0)}
                  </div>
                  <div className="text-xs text-gray-500">Assigned</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <UserX className="h-4 w-4 text-orange-600" />
                <div>
                  <div className="text-lg font-semibold">
                    {courseGroups.reduce((sum, cg) => sum + cg.offerings.filter(o => !o.assignedInstructor).length, 0)}
                  </div>
                  <div className="text-xs text-gray-500">Unassigned</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Search and Filters */}
          <div className="space-y-4">
            {/* Search Bar */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Search by course (CPSC 110), instructor name, term (2024-25-W1), section, status..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 hover:text-gray-600 transition-colors"
                  title="Clear search"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            {/* Filters and Controls */}
            <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
              <div className="flex flex-col sm:flex-row gap-3">
                {/* Status Filter */}
                <div className="flex items-center gap-2">
                  <Filter className="h-4 w-4 text-gray-500" />
                  <Select value={filterStatus} onValueChange={(value: 'all' | 'assigned' | 'unassigned') => setFilterStatus(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Offerings</SelectItem>
                      <SelectItem value="assigned">Assigned Only</SelectItem>
                      <SelectItem value="unassigned">Unassigned Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort Options */}
                <div className="flex items-center gap-2">
                  <SortAsc className="h-4 w-4 text-gray-500" />
                  <Select value={sortBy} onValueChange={(value: 'course' | 'instructor' | 'term' | 'recent') => setSortBy(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Most Recent</SelectItem>
                      <SelectItem value="course">Course Name</SelectItem>
                      <SelectItem value="instructor">Instructor</SelectItem>
                      <SelectItem value="term">Term Date</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* View Mode Toggle */}
              <div className="flex items-center gap-1 border rounded-lg p-1">
                <Button
                  variant={viewMode === 'list' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                  className="h-8 w-8 p-0"
                >
                  <List className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                  className="h-8 w-8 p-0"
                >
                  <Grid className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Results Summary */}
            {searchQuery && (
              <div className="flex items-center justify-end text-sm text-gray-500">
                <span className="text-xs">
                  Search: "{searchQuery}" • {filteredCourseGroups.reduce((sum, cg) => sum + cg.offerings.length, 0)} results
                </span>
              </div>
            )}
          </div>

          {/* Course Groups */}
          {filteredCourseGroups.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>{searchQuery ? 'No courses match your search' : 'No historical data found'}</p>
              <p className="text-sm">
                {searchQuery ? 'Try adjusting your search terms' : 'No past instructor assignments available'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            // Grid View
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourseGroups.slice(0, showAllItems ? undefined : 3).map((courseGroup) => (
                <Card key={courseGroup.courseId} className={`${courseGroup.offerings.length === 0 ? 'bg-gray-50' : ''} hover:shadow-md transition-shadow`}>
                  <CardHeader className="p-4">
                    <div className="space-y-2">
                      <CardTitle className={`text-lg ${courseGroup.offerings.length === 0 ? 'text-gray-400' : ''}`}>
                        {courseGroup.subject} {courseGroup.number}
                      </CardTitle>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {courseGroup.title}
                      </p>
                      <div className="flex items-center justify-between">
                        <div className="text-xs text-gray-500">
                          {courseGroup.offerings.length} offerings
                        </div>
                        <Badge variant="secondary" className="text-xs">
                          {Math.round((courseGroup.offerings.filter(o => o.assignedInstructor).length / courseGroup.offerings.length) * 100)}% assigned
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    {courseGroup.offerings.length > 0 ? (
                      <div className="space-y-2">
                        {courseGroup.offerings.slice(0, 3).map(offering => (
                          <div key={offering.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                            <div className="flex-1">
                              <div className="text-sm font-medium">Section {offering.section}</div>
                              <div className="text-xs text-gray-500">{offering.term.code}</div>
                            </div>
                            <div className="flex items-center gap-1">
                              {offering.assignedInstructor ? (
                                <Users className="h-3 w-3 text-green-600" />
                              ) : (
                                <UserX className="h-3 w-3 text-gray-400" />
                              )}
                            </div>
                          </div>
                        ))}
                        {courseGroup.offerings.length > 3 && (
                          <div className="text-xs text-gray-500 text-center">
                            +{courseGroup.offerings.length - 3} more offerings
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="text-center py-4 text-gray-400">
                        <span className="text-xs">No historical offerings</span>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            // List View (original)
            <div className="space-y-4">
              {filteredCourseGroups.slice(0, showAllItems ? undefined : 3).map((courseGroup) => (
                <div key={courseGroup.courseId} className="border rounded-lg bg-gray-50">
                  {/* Course Header */}
                  <div 
                    className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => toggleCourseExpansion(courseGroup.courseId)}
                  >
                    <div className="flex items-center gap-3">
                      {expandedCourses.has(courseGroup.courseId) ? (
                        <ChevronDown className="h-5 w-5 text-gray-500" />
                      ) : (
                        <ChevronRight className="h-5 w-5 text-gray-500" />
                      )}
                      <div>
                        <h3 className="font-semibold text-gray-900">
                          {courseGroup.subject} {courseGroup.number} - {courseGroup.title}
                        </h3>
                        <p className="text-sm text-gray-600">
                          {courseGroup.offerings.length} historical offering{courseGroup.offerings.length !== 1 ? 's' : ''}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="text-right">
                        <div className="text-sm font-medium text-gray-900">
                          {courseGroup.offerings.filter(o => o.assignedInstructor).length} / {courseGroup.offerings.length}
                        </div>
                        <div className="text-xs text-gray-500">assigned</div>
                      </div>
                      <Badge variant="secondary" className="ml-2">
                        {Math.round((courseGroup.offerings.filter(o => o.assignedInstructor).length / courseGroup.offerings.length) * 100)}%
                      </Badge>
                    </div>
                  </div>

                  {/* Offerings */}
                  {expandedCourses.has(courseGroup.courseId) && (
                    <div className="border-t bg-white">
                      {courseGroup.offerings.map((offering) => (
                        <div key={offering.id} className="p-4 border-b last:border-b-0">
                          <div className="flex items-center justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium">Section {offering.section}</span>
                                <Badge variant="outline" className="text-xs">
                                  {offering.term.code}
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {offering.seats} seats
                                </Badge>
                                <Badge variant="outline" className="text-xs">
                                  {offering.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-gray-600">
                                {offering.term.name} • {new Date(offering.term.startDate).toLocaleDateString()} to {new Date(offering.term.endDate).toLocaleDateString()}
                              </p>
                            </div>
                            <div className="flex items-center gap-2">
                              {offering.assignedInstructor ? (
                                <div className="flex items-center gap-2">
                                  <Users className="h-4 w-4 text-green-600" />
                                  <div className="text-right">
                                    <p className="text-sm font-medium text-gray-900">
                                      {offering.assignedInstructor.userPreferredName || 
                                       `${offering.assignedInstructor.userFirstName} ${offering.assignedInstructor.userLastName}`}
                                    </p>
                                    <p className="text-xs text-gray-600">
                                      {offering.assignedInstructor.userEmail}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <div className="flex items-center gap-2">
                                  <UserX className="h-4 w-4 text-gray-400" />
                                  <span className="text-sm text-gray-500">No instructor assigned</span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
          
          {/* Show More/Less Button */}
          {filteredCourseGroups.length > 3 && (
            <div className="flex justify-center mt-4">
              <Button
                variant="outline"
                onClick={() => setShowAllItems(!showAllItems)}
                className="px-6"
              >
                {showAllItems ? 'Show Less' : `Show ${filteredCourseGroups.length - 3} More`}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 