'use client';

import { useState, useEffect } from 'react';
import Sidebar from '@/components/ui/updateSidebar';
import UpdateHeader from '@/components/ui/updateHeader';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Users, 
  Clock, 
  Award, 
  GraduationCap, 
  BookOpen, 
  Mail, 
  Calendar,
  ChevronDown,
  ChevronRight
} from 'lucide-react';

interface Term {
  id: string;
  code: string;
  name: string;
  startDate: string;
  endDate: string;
}

interface TA {
  id: string;
  name: string;
  email: string;
  studentNumber: string;
  programLevel: string;
  yearStanding: string;
  major: string;
  gpa?: number;
  percentage?: number;
  department: string;
  taSummary: string;
  skills: string[];
  qualifications: string[];
  relevantCourses: string[];
  teachingExperience: string;
  assignments: Array<{
    id: string;
    status: string;
    assignedHours: number;
    dutyName: string;
    assignedAt: string;
  }>;
}

interface CourseAssignment {
  course: {
    id: string;
    code: string;
    title: string;
  };
  offering: {
    id: string;
    section: string;
    term: {
      code: string;
      name: string;
      id: string;
    };
  };
  tas: TA[];
}

interface TAAssignmentsData {
  assignments: CourseAssignment[];
  summary: {
    totalCourses: number;
    totalTAs: number;
    totalAssignments: number;
  };
}

export default function InstructorTAAssignmentsPage() {
  const [assignments, setAssignments] = useState<TAAssignmentsData | null>(null);
  const [terms, setTerms] = useState<Term[]>([]);
  const [currentTerm, setCurrentTerm] = useState<Term | null>(null);
  const [selectedTermId, setSelectedTermId] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [expandedTAs, setExpandedTAs] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchTerms();
  }, []);

  useEffect(() => {
    if (currentTerm) {
      setSelectedTermId(currentTerm.id);
      fetchAssignments(currentTerm.id);
    }
  }, [currentTerm]);

  const fetchTerms = async () => {
    try {
      const response = await fetch('/api/terms');
      if (!response.ok) {
        throw new Error('Failed to fetch terms');
      }
      const data = await response.json();
      setTerms(data.terms);
      setCurrentTerm(data.currentTerm);
    } catch (error: any) {
      console.error('Error fetching terms:', error);
      setError(error.message);
    }
  };

  const fetchAssignments = async (termId: string) => {
    try {
      setLoading(true);
      const token = localStorage.getItem('token') || sessionStorage.getItem('token');
      
      if (!token) {
        setError('Authentication required');
        return;
      }

      const response = await fetch(`/api/instructor/ta-assignments?termId=${termId}`, {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to fetch assignments');
      }

      const data = await response.json();
      setAssignments(data);
    } catch (error: any) {
      console.error('Error fetching assignments:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleTermChange = (termId: string) => {
    setSelectedTermId(termId);
    fetchAssignments(termId);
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

  const toggleTAExpansion = (taId: string) => {
    const newExpanded = new Set(expandedTAs);
    if (newExpanded.has(taId)) {
      newExpanded.delete(taId);
    } else {
      newExpanded.add(taId);
    }
    setExpandedTAs(newExpanded);
  };

  const getTotalHoursForTA = (ta: TA) => {
    return ta.assignments.reduce((sum, assignment) => sum + assignment.assignedHours, 0);
  };

  if (loading && !assignments) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <UpdateHeader 
            heading="TA Assignments"
            subheading="View finalized TA assignments for your courses"
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Loading TA assignments...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <UpdateHeader 
            heading="TA Assignments"
            subheading="View finalized TA assignments for your courses"
          />
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <p className="text-red-600 mb-4">{error}</p>
              <Button onClick={() => fetchTerms()}>Try Again</Button>
            </div>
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
          heading="TA Assignments"
          subheading="View finalized TA assignments for your courses"
        />
        
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            {/* Term Selector */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <label className="text-sm font-medium text-gray-700">Term:</label>
                <Select value={selectedTermId} onValueChange={handleTermChange}>
                  <SelectTrigger className="w-48">
                    <SelectValue placeholder="Select term" />
                  </SelectTrigger>
                  <SelectContent>
                    {terms.map((term) => (
                      <SelectItem key={term.id} value={term.id}>
                        {term.code}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            {assignments && (
              <>
                {/* Summary Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Courses</CardTitle>
                      <BookOpen className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{assignments.summary.totalCourses}</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total TAs</CardTitle>
                      <Users className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{assignments.summary.totalTAs}</div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                      <CardTitle className="text-sm font-medium">Total Assignments</CardTitle>
                      <Clock className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">{assignments.summary.totalAssignments}</div>
                    </CardContent>
                  </Card>
                </div>

                {/* Course Assignments */}
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">Course Assignments</h2>
                  
                  {assignments.assignments.length === 0 ? (
                    <Card>
                      <CardContent className="pt-6">
                        <div className="text-center py-8">
                          <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No TA Assignments</h3>
                          <p className="text-gray-600">
                            {selectedTermId 
                              ? 'You don\'t have any finalized TA assignments for the selected term.'
                              : 'You don\'t have any finalized TA assignments yet.'
                            }
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ) : (
                    assignments.assignments.map((courseAssignment) => (
                      <Card key={courseAssignment.course.id} className="overflow-hidden">
                        <CardHeader 
                          className="cursor-pointer hover:bg-gray-50 transition-colors"
                          onClick={() => toggleCourseExpansion(courseAssignment.course.id)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {expandedCourses.has(courseAssignment.course.id) ? (
                                <ChevronDown className="h-5 w-5 text-gray-500" />
                              ) : (
                                <ChevronRight className="h-5 w-5 text-gray-500" />
                              )}
                              <div>
                                <CardTitle className="text-lg">{courseAssignment.course.code}</CardTitle>
                                <CardDescription>
                                  {courseAssignment.course.title} • Section {courseAssignment.offering.section} • {courseAssignment.offering.term.name}
                                </CardDescription>
                              </div>
                            </div>
                            <Badge variant="secondary" className="ml-4">
                              {courseAssignment.tas.length} TA{courseAssignment.tas.length !== 1 ? 's' : ''}
                            </Badge>
                          </div>
                        </CardHeader>

                        {expandedCourses.has(courseAssignment.course.id) && (
                          <CardContent className="pt-0">
                            <div className="space-y-4">
                              {courseAssignment.tas.map((ta) => (
                                <div key={ta.id} className="border rounded-lg p-4 bg-gray-50">
                                  <div 
                                    className="flex items-center justify-between cursor-pointer hover:bg-gray-100 p-2 rounded transition-colors"
                                    onClick={() => toggleTAExpansion(ta.id)}
                                  >
                                    <div className="flex items-center space-x-3">
                                      {expandedTAs.has(ta.id) ? (
                                        <ChevronDown className="h-4 w-4 text-gray-500" />
                                      ) : (
                                        <ChevronRight className="h-4 w-4 text-gray-500" />
                                      )}
                                      <div>
                                        <h4 className="font-medium text-gray-900">{ta.name}</h4>
                                        <p className="text-sm text-gray-600">{ta.email}</p>
                                      </div>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                      <Badge variant="outline">
                                        {getTotalHoursForTA(ta)} hours
                                      </Badge>
                                      <Badge variant="secondary">
                                        {ta.programLevel}
                                      </Badge>
                                    </div>
                                  </div>

                                  {expandedTAs.has(ta.id) && (
                                    <div className="mt-4 space-y-4">
                                      {/* Basic Info */}
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                          <label className="text-sm font-medium text-gray-600">Student Number</label>
                                          <p className="text-gray-900">{ta.studentNumber}</p>
                                        </div>
                                        <div>
                                          <label className="text-sm font-medium text-gray-600">Program</label>
                                          <p className="text-gray-900">{ta.major} • {ta.yearStanding}</p>
                                        </div>
                                        {ta.gpa && (
                                          <div>
                                            <label className="text-sm font-medium text-gray-600">GPA</label>
                                            <p className="text-gray-900">{ta.gpa}</p>
                                          </div>
                                        )}
                                        {ta.percentage && (
                                          <div>
                                            <label className="text-sm font-medium text-gray-600">Percentage</label>
                                            <p className="text-gray-900">{ta.percentage}%</p>
                                          </div>
                                        )}
                                      </div>

                                      {/* Skills */}
                                      {ta.skills.length > 0 && (
                                        <div>
                                          <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                                            <Award className="h-4 w-4" />
                                            Skills
                                          </label>
                                          <div className="flex flex-wrap gap-2 mt-1">
                                            {ta.skills.map((skill, index) => (
                                              <Badge key={index} variant="secondary">
                                                {skill}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Qualifications */}
                                      {ta.qualifications.length > 0 && (
                                        <div>
                                          <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                                            <GraduationCap className="h-4 w-4" />
                                            Qualifications
                                          </label>
                                          <div className="flex flex-wrap gap-2 mt-1">
                                            {ta.qualifications.map((qual, index) => (
                                              <Badge key={index} variant="outline">
                                                {qual}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Previous Courses */}
                                      {ta.relevantCourses.length > 0 && (
                                        <div>
                                          <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                                            <BookOpen className="h-4 w-4" />
                                            Previous/Relevant Courses
                                          </label>
                                          <div className="flex flex-wrap gap-2 mt-1">
                                            {ta.relevantCourses.map((course, index) => (
                                              <Badge key={index} variant="outline">
                                                {course}
                                              </Badge>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {/* Teaching Experience */}
                                      {ta.teachingExperience && (
                                        <div>
                                          <label className="text-sm font-medium text-gray-600">Teaching Experience</label>
                                          <p className="text-gray-900 mt-1">{ta.teachingExperience}</p>
                                        </div>
                                      )}

                                      {/* TA Summary */}
                                      {ta.taSummary && (
                                        <div>
                                          <label className="text-sm font-medium text-gray-600">TA Summary</label>
                                          <p className="text-gray-900 mt-1 leading-relaxed">{ta.taSummary}</p>
                                        </div>
                                      )}

                                      {/* Assignments */}
                                      <div>
                                        <label className="text-sm font-medium text-gray-600 flex items-center gap-2">
                                          <Clock className="h-4 w-4" />
                                          Current Assignments
                                        </label>
                                        <div className="mt-2 space-y-2">
                                          {ta.assignments.map((assignment) => (
                                            <div key={assignment.id} className="flex items-center justify-between p-3 bg-white rounded border">
                                              <div>
                                                <p className="font-medium">{assignment.dutyName}</p>
                                                <p className="text-sm text-gray-600">
                                                  Assigned {new Date(assignment.assignedAt).toLocaleDateString()}
                                                </p>
                                              </div>
                                              <Badge variant="default">
                                                {assignment.assignedHours} hours
                                              </Badge>
                                            </div>
                                          ))}
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </CardContent>
                        )}
                      </Card>
                    ))
                  )}
                </div>
              </>
            )}
          </div>
        </main>
      </div>
    </div>
  );
} 