'use client';

import { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ChevronDown, ChevronRight, Search, BookOpen, Calendar, Clock, Grid, List, Filter, SortAsc, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';

interface Course {
  id: string;
  subject: string;
  number: string;
  title: string;
  description?: string;
}

interface Term {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
  applicationDeadline?: string;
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
  syllabusUrl?: string;
  isDeleted: boolean;
  deletedAt?: string;
  createdAt: string;
  updatedAt: string;
  course: Course;
  term: Term;
}

interface CourseMeeting {
  id: string;
  offeringId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
}

interface CourseWithRelations extends Course {
  offerings: Array<CourseOfferingWithRelations>;
}

interface CourseOfferingWithRelations extends CourseOffering {
  course: Course;
  term: Term;
  meetings: Array<CourseMeeting>;
}

export default function HistoricalCourseHierarchy() {
  const [courses, setCourses] = useState<CourseWithRelations[]>([]);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [expandedOfferings, setExpandedOfferings] = useState<Set<string>>(new Set());
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'list' | 'grid'>('grid');
  const [sortBy, setSortBy] = useState<'course' | 'term' | 'recent'>('recent');
  const [filterStatus, setFilterStatus] = useState<'all' | 'with-offerings' | 'no-offerings'>('all');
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

      // Fetch historical course hierarchy data
      const response = await fetch('/api/admin/courses/historical', { headers });

      if (!response.ok) {
        throw new Error('Failed to fetch historical data');
      }

      const data = await response.json();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching historical course hierarchy:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const toggleCourse = (courseId: string) => {
    const newExpanded = new Set(expandedCourses);
    if (newExpanded.has(courseId)) {
      newExpanded.delete(courseId);
    } else {
      newExpanded.add(courseId);
    }
    setExpandedCourses(newExpanded);
  };

  const toggleOffering = (offeringId: string) => {
    const newExpanded = new Set(expandedOfferings);
    if (newExpanded.has(offeringId)) {
      newExpanded.delete(offeringId);
    } else {
      newExpanded.add(offeringId);
    }
    setExpandedOfferings(newExpanded);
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

  const filteredCourses = courses
    .filter((course) => {
      // Search filter
      if (searchQuery.trim()) {
        const searchLower = searchQuery.toLowerCase();
        const courseMatch = 
          course.subject.toLowerCase().includes(searchLower) ||
          course.number.toLowerCase().includes(searchLower) ||
          course.title.toLowerCase().includes(searchLower) ||
          (course.description?.toLowerCase().includes(searchLower) ?? false) ||
          `${course.subject}${course.number}`.toLowerCase().includes(searchLower) ||
          `${course.subject} ${course.number}`.toLowerCase().includes(searchLower);

        if (courseMatch) return true;

        // If no direct course match, check offerings
        const offeringMatch = course.offerings.some((offering) => {
          return (
            offering.section.toLowerCase().includes(searchLower) ||
            offering.term.code.toLowerCase().includes(searchLower) ||
            offering.term.name.toLowerCase().includes(searchLower) ||
            offering.status.toLowerCase().includes(searchLower) ||
            offering.seats.toString().includes(searchLower) ||
            `section ${offering.section}`.toLowerCase().includes(searchLower)
          );
        });

        if (!offeringMatch) return false;
      }

      // Status filter
      if (filterStatus !== 'all') {
        if (filterStatus === 'with-offerings') {
          return course.offerings.length > 0;
        } else if (filterStatus === 'no-offerings') {
          return course.offerings.length === 0;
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
            Historical Course Hierarchy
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
            Historical Course Hierarchy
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
          Historical Course Hierarchy
        </CardTitle>
        <div className="text-sm text-gray-600 mt-2">
          View all past course offerings and their structure from ended sessions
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
                  <div className="text-lg font-semibold">{courses.length}</div>
                  <div className="text-xs text-gray-500">Total Courses</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-green-600" />
                <div>
                  <div className="text-lg font-semibold">{courses.reduce((sum, cg) => sum + cg.offerings.length, 0)}</div>
                  <div className="text-xs text-gray-500">Total Offerings</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-purple-600" />
                <div>
                  <div className="text-lg font-semibold">
                    {courses.reduce((sum, cg) => sum + cg.offerings.reduce((oSum, o) => oSum + o.meetings.length, 0), 0)}
                  </div>
                  <div className="text-xs text-gray-500">Total Meetings</div>
                </div>
              </div>
            </Card>
            <Card className="p-4">
              <div className="flex items-center gap-2">
                <Filter className="h-4 w-4 text-orange-600" />
                <div>
                  <div className="text-lg font-semibold">
                    {courses.filter(c => c.offerings.length > 0).length}
                  </div>
                  <div className="text-xs text-gray-500">With Offerings</div>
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
                placeholder="Search by course (CPSC 110), term (2024-25-W1), section (001), status (open)..."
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
                  <Select value={filterStatus} onValueChange={(value: 'all' | 'with-offerings' | 'no-offerings') => setFilterStatus(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Filter by status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Courses</SelectItem>
                      <SelectItem value="with-offerings">With Offerings</SelectItem>
                      <SelectItem value="no-offerings">No Offerings</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Sort Options */}
                <div className="flex items-center gap-2">
                  <SortAsc className="h-4 w-4 text-gray-500" />
                  <Select value={sortBy} onValueChange={(value: 'course' | 'term' | 'recent') => setSortBy(value)}>
                    <SelectTrigger className="w-40">
                      <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="recent">Most Recent</SelectItem>
                      <SelectItem value="course">Course Name</SelectItem>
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
                  Search: "{searchQuery}" • {filteredCourses.reduce((sum, cg) => sum + cg.offerings.length, 0)} results
                </span>
              </div>
            )}
          </div>

          {/* Course Hierarchy */}
          {filteredCourses.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>{searchQuery ? 'No courses match your search' : 'No historical data found'}</p>
              <p className="text-sm">
                {searchQuery ? 'Try adjusting your search terms' : 'No past course offerings available'}
              </p>
            </div>
          ) : viewMode === 'grid' ? (
            // Grid View
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredCourses.slice(0, showAllItems ? undefined : 3).map((course) => (
                <Card key={course.id} className={`${course.offerings.length === 0 ? 'bg-gray-50' : ''} hover:shadow-md transition-shadow`}>
                  <CardHeader className="p-4">
                    <div className="space-y-2">
                      <CardTitle className={`text-lg ${course.offerings.length === 0 ? 'text-gray-400' : ''}`}>
                        {course.subject} {course.number}
                      </CardTitle>
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {course.title}
                      </p>
                      <div className="flex items-center gap-4 text-xs text-gray-500">
                        <span>{course.offerings.length} offerings</span>
                        <span>•</span>
                        <span>{course.offerings.reduce((sum, o) => sum + o.meetings.length, 0)} meetings</span>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="p-4 pt-0">
                    {course.offerings.length > 0 ? (
                      <div className="space-y-2">
                        {course.offerings.slice(0, 3).map(offering => {
                          const status = getTermStatus(offering.term.endDate);
                          return (
                            <div key={offering.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex-1">
                                <div className="text-sm font-medium">Section {offering.section}</div>
                                <div className="text-xs text-gray-500">{offering.term.code}</div>
                              </div>
                              <Badge className={`text-xs ${status.color}`}>
                                {status.status}
                              </Badge>
                            </div>
                          );
                        })}
                        {course.offerings.length > 3 && (
                          <div className="text-xs text-gray-500 text-center">
                            +{course.offerings.length - 3} more offerings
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
            <div className="space-y-2">
              {filteredCourses.slice(0, showAllItems ? undefined : 3).map((course) => (
                <Card key={course.id} className={course.offerings.length === 0 ? 'bg-gray-50' : ''}>
                  <CardHeader className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <button onClick={() => toggleCourse(course.id)} className="p-1">
                          {expandedCourses.has(course.id) ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                        <div>
                          <CardTitle className={`text-lg ${course.offerings.length === 0 ? 'text-gray-400' : ''}`}>
                            {course.subject} {course.number} - {course.title}
                          </CardTitle>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                            <span>{course.offerings.length} offerings</span>
                            <span>•</span>
                            <span>{course.offerings.reduce((sum, o) => sum + o.meetings.length, 0)} meetings</span>
                            <span>•</span>
                            <span>{course.offerings.reduce((sum, o) => sum + o.seats, 0)} total seats</span>
                          </div>
                          {/* Offerings as tags */}
                          {course.offerings.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-1">
                              {course.offerings.map(offering => {
                                const status = getTermStatus(offering.term.endDate);
                                return (
                                  <span key={offering.id} className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${status.color}`}>
                                    Section {offering.section} • {offering.term.code}
                                  </span>
                                );
                              })}
                            </div>
                          )}
                          {course.offerings.length === 0 && (
                            <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-gray-200 text-gray-500">No historical offerings</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardHeader>

                  {expandedCourses.has(course.id) && (
                    <CardContent className="p-4 pt-0">
                      <div className="space-y-2">
                        {course.offerings.map((offering) => {
                          const status = getTermStatus(offering.term.endDate);
                          const daysSinceEnd = getDaysSinceEnd(offering.term.endDate);
                          
                          return (
                            <Card key={offering.id} className="ml-8">
                              <CardHeader className="p-4">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-2">
                                    <button onClick={() => toggleOffering(offering.id)} className="p-1">
                                      {expandedOfferings.has(offering.id) ? (
                                        <ChevronDown className="w-4 h-4" />
                                      ) : (
                                        <ChevronRight className="w-4 h-4" />
                                      )}
                                    </button>
                                    <div>
                                      <div className="font-medium">
                                        Section {offering.section} - {offering.term.code} ({offering.status})
                                      </div>
                                      <div className="text-sm text-gray-500">
                                        {offering.seats} seats • {offering.term.name}
                                      </div>
                                      <div className="flex items-center gap-2 mt-1">
                                        <Badge className={status.color}>
                                          {status.status}
                                        </Badge>
                                        <span className="text-xs text-gray-500">
                                          Ended {daysSinceEnd} days ago
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                </div>
                              </CardHeader>

                              {expandedOfferings.has(offering.id) && (
                                <CardContent className="p-4 pt-0">
                                  <div className="space-y-2">
                                    {offering.meetings.length > 0 ? (
                                      offering.meetings.map((meeting) => (
                                        <Card key={meeting.id} className="ml-8">
                                          <CardHeader className="p-4">
                                            <div className="flex items-center space-x-2">
                                              <Clock className="h-4 w-4 text-gray-400" />
                                              <div>
                                                <div className="font-medium">
                                                  {meeting.dayOfWeek === 1 ? 'Monday' :
                                                   meeting.dayOfWeek === 2 ? 'Tuesday' :
                                                   meeting.dayOfWeek === 3 ? 'Wednesday' :
                                                   meeting.dayOfWeek === 4 ? 'Thursday' :
                                                   meeting.dayOfWeek === 5 ? 'Friday' :
                                                   meeting.dayOfWeek === 6 ? 'Saturday' : 'Sunday'}
                                                </div>
                                                <div className="text-sm text-gray-500">
                                                  {meeting.startTime} - {meeting.endTime}
                                                </div>
                                              </div>
                                            </div>
                                          </CardHeader>
                                        </Card>
                                      ))
                                    ) : (
                                      <div className="ml-8 text-sm text-gray-500 italic">
                                        No meetings scheduled
                                      </div>
                                    )}
                                  </div>
                                </CardContent>
                              )}
                            </Card>
                          );
                        })}
                      </div>
                    </CardContent>
                  )}
                </Card>
              ))}
            </div>
          )}
          
          {/* Show More/Less Button */}
          {filteredCourses.length > 3 && (
            <div className="flex justify-center mt-4">
              <Button
                variant="outline"
                onClick={() => setShowAllItems(!showAllItems)}
                className="px-6"
              >
                {showAllItems ? 'Show Less' : `Show ${filteredCourses.length - 3} More`}
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
} 