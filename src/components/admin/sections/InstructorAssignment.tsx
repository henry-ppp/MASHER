'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Loader2, Plus, Trash2, User, BookOpen, ChevronDown, ChevronRight, ChevronUp, Users, Search } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';

interface Instructor {
  id: string;
  ubcEmail: string;
  username: string;
  legalFirst: string;
  legalLast: string;
  preferredName?: string;
  phone?: string;
  avatarUrl?: string;
}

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

interface InstructorAssignmentProps {
  courseId?: string;
  termCode?: string;
  preselectedCourseId?: string;
  preselectedTermCode?: string;
  onInstructorAssigned?: () => void;
}

export default function InstructorAssignment({ 
  courseId, 
  termCode, 
  preselectedCourseId, 
  preselectedTermCode, 
  onInstructorAssigned 
}: InstructorAssignmentProps = {}) {
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([]);
  const [availableInstructors, setAvailableInstructors] = useState<Instructor[]>([]);
  const [availableOfferings, setAvailableOfferings] = useState<CourseOffering[]>([]);
  const [courseGroups, setCourseGroups] = useState<CourseGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<string>('');
  const [selectedOffering, setSelectedOffering] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [showAllCourses, setShowAllCourses] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [isExpanded, setIsExpanded] = useState(false);
  const { toast } = useToast();

  // Use the first available prop name for course and term
  const targetCourseId = courseId || preselectedCourseId;
  const targetTermCode = termCode || preselectedTermCode;

  const fetchData = async () => {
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

      // Build query parameters for filtering
      const queryParams = new URLSearchParams();
      if (targetCourseId) {
        queryParams.append('courseId', targetCourseId);
      }
      if (targetTermCode) {
        queryParams.append('termCode', targetTermCode);
      }

      const [assignmentsRes, instructorsRes, offeringsRes] = await Promise.all([
        fetch('/api/admin/instructors', { headers }),
        fetch('/api/admin/instructors/available', { headers }),
        fetch(`/api/admin/offerings${queryParams.toString() ? `?${queryParams.toString()}` : ''}`, { headers }),
      ]);

      if (!assignmentsRes.ok || !instructorsRes.ok || !offeringsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [assignmentsData, instructorsData, offeringsData] = await Promise.all([
        assignmentsRes.json(),
        instructorsRes.json(),
        offeringsRes.json(),
      ]);

      setAssignments(assignmentsData);
      setAvailableInstructors(instructorsData);
      setAvailableOfferings(offeringsData);

      // Group offerings by course and add assignment info
      const groupedCourses = groupOfferingsByCourse(offeringsData, assignmentsData);
      setCourseGroups(groupedCourses);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  const groupOfferingsByCourse = (offerings: CourseOffering[], assignments: InstructorAssignment[]): CourseGroup[] => {
    const courseMap = new Map<string, CourseGroup>();

    offerings.forEach(offering => {
      const courseKey = offering.courseId;
      const assignment = assignments.find(a => a.courseOfferingId === offering.id);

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
      courseGroup.offerings.push({
        ...offering,
        assignedInstructor: assignment
      });
    });

    // Sort offerings within each course by section
    courseMap.forEach(courseGroup => {
      courseGroup.offerings.sort((a, b) => a.section.localeCompare(b.section));
    });

    // Sort courses by whether they have offerings first, then by subject and number
    return Array.from(courseMap.values()).sort((a, b) => {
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
    });
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Get current user roles
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  // Handle preselection when data is loaded and target course/term is provided
  useEffect(() => {
    if (!isLoading && targetCourseId && courseGroups.length > 0) {
      // Find the target course
      const targetCourse = courseGroups.find(course => course.courseId === targetCourseId);
      
      if (targetCourse) {
        // Expand the target course
        setExpandedCourses(new Set([targetCourse.courseId]));
        
        // Find unassigned offerings for this course
        const unassignedOfferings = targetCourse.offerings.filter(offering => !offering.assignedInstructor);
        
        if (unassignedOfferings.length > 0) {
          // If there are unassigned offerings, automatically open the assign dialog
          setSelectedOffering(unassignedOfferings[0].id);
          setShowAssignDialog(true);
        }
      }
    }
  }, [isLoading, targetCourseId, courseGroups]);

  // Get role-based color classes
  const getRoleBasedColors = () => {
    if (userRoles.includes('super_admin')) {
      return {
        buttonOutline: 'border-purple-600 text-purple-600 hover:bg-purple-50',
        icon: 'text-purple-600',
        headerBg: 'bg-purple-500/20',
        headerText: 'text-gray-900'
      };
    } else if (userRoles.includes('admin')) {
      return {
        buttonOutline: 'border-pink-600 text-pink-600 hover:bg-pink-50',
        icon: 'text-pink-600',
        headerBg: 'bg-pink-500/20',
        headerText: 'text-gray-900'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        buttonOutline: 'border-orange-600 text-orange-600 hover:bg-orange-50',
        icon: 'text-orange-600',
        headerBg: 'bg-orange-500/20',
        headerText: 'text-gray-900'
      };
    } else {
      return {
        buttonOutline: 'border-blue-600 text-blue-600 hover:bg-blue-50',
        icon: 'text-blue-600',
        headerBg: 'bg-blue-500/20',
        headerText: 'text-gray-900'
      };
    }
  };

  const toggleCourseExpansion = (courseId: string) => {
    setExpandedCourses(prev => {
      const newSet = new Set(prev);
      if (newSet.has(courseId)) {
        newSet.delete(courseId);
      } else {
        newSet.add(courseId);
      }
      return newSet;
    });
  };

  const filteredCourseGroups = courseGroups.filter(courseGroup => {
    const searchLower = searchQuery.toLowerCase();
    return (
      courseGroup.subject.toLowerCase().includes(searchLower) ||
      courseGroup.number.toLowerCase().includes(searchLower) ||
      courseGroup.title.toLowerCase().includes(searchLower) ||
      courseGroup.offerings.some(offering => 
        offering.assignedInstructor && (
          offering.assignedInstructor.userFirstName.toLowerCase().includes(searchLower) ||
          offering.assignedInstructor.userLastName.toLowerCase().includes(searchLower) ||
          offering.assignedInstructor.userPreferredName?.toLowerCase().includes(searchLower) ||
          offering.assignedInstructor.userEmail.toLowerCase().includes(searchLower)
        )
      )
    );
  });

  const handleQuickAssign = (offeringId: string) => {
    setSelectedOffering(offeringId);
    setShowAssignDialog(true);
  };

  const handleAssignInstructor = async () => {
    if (!selectedInstructor || !selectedOffering) {
      toast({
        title: 'Error',
        description: 'Please select both an instructor and a course offering',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsAssigning(true);
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch('/api/admin/instructors', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId: selectedInstructor,
          courseOfferingId: selectedOffering,
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to assign instructor');
      }

      toast({
        title: 'Success',
        description: 'Instructor assigned successfully',
      });

      setShowAssignDialog(false);
      setSelectedInstructor('');
      setSelectedOffering('');
      await fetchData();
      
      // Call the callback if provided
      if (onInstructorAssigned) {
        onInstructorAssigned();
      }
    } catch (error) {
      console.error('Error assigning instructor:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to assign instructor',
        variant: 'destructive',
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleRemoveAssignment = async (assignmentId: string) => {
    if (!confirm('Are you sure you want to remove this instructor assignment?')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/instructors/${assignmentId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to remove assignment');
      }

      toast({
        title: 'Success',
        description: 'Instructor assignment removed successfully',
      });

      await fetchData();
      
      // Call the callback if provided
      if (onInstructorAssigned) {
        onInstructorAssigned();
      }
    } catch (error) {
      console.error('Error removing assignment:', error);
      toast({
        title: 'Error',
        description: error instanceof Error ? error.message : 'Failed to remove assignment',
        variant: 'destructive',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center p-8">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading instructor assignments...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
        <p className="text-red-800">Error: {error}</p>
        <Button onClick={fetchData} className="mt-2">Retry</Button>
      </div>
    );
  }

  const roleColors = getRoleBasedColors();

  return (
    <div>
      <Accordion 
        defaultExpanded={true} 
        expanded={isExpanded}
        onChange={(event, expanded) => setIsExpanded(expanded)}
        sx={{ 
          boxShadow: 'none', 
          border: 'none', 
          backgroundColor: isExpanded ? 'transparent' : 'rgba(0,0,0,0.02)', 
          marginLeft: '-16px',
          borderRadius: isExpanded ? '0' : '8px',
          overflow: 'hidden'
        }}
        className={!isExpanded ? roleColors.headerBg : ''}
      >
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon sx={{ color: '#1f2937' }} />}
          aria-controls="instructor-content"
          id="instructor-header"
          sx={{
            backgroundColor: 'transparent',
            borderRadius: '0',
            padding: '8px 16px',
            '&:hover': { backgroundColor: 'transparent' },
            '& .MuiAccordionSummary-content': {
              margin: '0',
              alignItems: 'flex-start',
              gap: '12px',
              paddingLeft: '0'
            }
          }}
        >
          {isExpanded && <div className={roleColors.headerBg + " absolute inset-0 rounded-t-lg"}></div>}
          <div className="relative z-10 flex items-start">
            <div className="flex flex-col">
              <div className="flex items-center gap-4">
                <Typography component="div" sx={{ fontWeight: 'bold', fontSize: '1.5rem', color: '#1f2937' }}>
                  Instructor Assignments
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Manage instructor assignments for course offerings
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-6 p-6 rounded-b-lg">
            {/* Header with Search and Count */}
            <div className="flex items-center justify-between">
              <div className="flex-1 mr-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    type="text"
                    placeholder="Search courses, instructors, or subjects..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4"
                  />
                </div>
              </div>
              <div className="text-sm text-gray-500">
                {filteredCourseGroups.length} of {courseGroups.length} courses • {availableOfferings.length} offerings
              </div>
            </div>

            {/* Course Groups */}
            {filteredCourseGroups.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>{searchQuery ? 'No courses match your search' : 'No courses found'}</p>
                <p className="text-sm">
                  {searchQuery ? 'Try adjusting your search terms' : 'Add some course offerings to get started'}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredCourseGroups.slice(0, showAllCourses ? filteredCourseGroups.length : 3).map((courseGroup) => (
                  <div key={courseGroup.courseId} className="border rounded-lg bg-white">
                    {/* Course Header */}
                    <div 
                      className="flex items-center justify-between p-4 cursor-pointer hover:bg-gray-50 transition-colors"
                      onClick={() => toggleCourseExpansion(courseGroup.courseId)}
                    >
                      <div className="flex items-center gap-3">
                        {expandedCourses.has(courseGroup.courseId) ? (
                          <ChevronDown className="h-5 w-5 text-gray-500" />
                        ) : (
                          <ChevronRight className="h-5 w-5 text-gray-500" />
                        )}
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {courseGroup.subject} {courseGroup.number} - {courseGroup.title}
                          </h4>
                          <p className="text-sm text-gray-500">
                            {courseGroup.offerings.length} offering{courseGroup.offerings.length !== 1 ? 's' : ''} • {
                              courseGroup.offerings.filter(o => o.assignedInstructor).length
                            } assigned
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          courseGroup.offerings.filter(o => o.assignedInstructor).length === courseGroup.offerings.length
                            ? 'bg-green-100 text-green-800'
                            : courseGroup.offerings.filter(o => o.assignedInstructor).length > 0
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {courseGroup.offerings.filter(o => o.assignedInstructor).length === courseGroup.offerings.length
                            ? 'Complete'
                            : courseGroup.offerings.filter(o => o.assignedInstructor).length > 0
                            ? 'Partial'
                            : 'Unassigned'
                          }
                        </span>
                      </div>
                    </div>

                    {/* Course Offerings */}
                    {expandedCourses.has(courseGroup.courseId) && (
                      <div className="border-t bg-gray-50">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Section</TableHead>
                              <TableHead>Term</TableHead>
                              <TableHead>Status</TableHead>
                              <TableHead>Instructor</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {courseGroup.offerings.map((offering) => (
                              <TableRow key={offering.id}>
                                <TableCell className="font-medium">
                                  {offering.section}
                                </TableCell>
                                <TableCell>{offering.term.code}</TableCell>
                                <TableCell>
                                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                    offering.status === 'open' ? 'bg-green-100 text-green-800' :
                                    offering.status === 'closed' ? 'bg-red-100 text-red-800' :
                                    'bg-gray-100 text-gray-800'
                                  }`}>
                                    {offering.status}
                                  </span>
                                </TableCell>
                                <TableCell>
                                  {offering.assignedInstructor ? (
                                    <div>
                                      <div className="font-medium">
                                        {offering.assignedInstructor.userPreferredName || 
                                         `${offering.assignedInstructor.userFirstName} ${offering.assignedInstructor.userLastName}`}
                                      </div>
                                      <div className="text-sm text-gray-500">{offering.assignedInstructor.userEmail}</div>
                                    </div>
                                  ) : (
                                    <span className="text-gray-400 italic">No instructor assigned</span>
                                  )}
                                </TableCell>
                                <TableCell className="text-right">
                                  {offering.assignedInstructor ? (
                                    <Button
                                      variant="ghost"
                                      size="sm"
                                      onClick={() => handleRemoveAssignment(offering.assignedInstructor!.instructorId)}
                                      className="text-red-600 hover:text-red-800"
                                    >
                                      <Trash2 className="h-4 w-4" />
                                    </Button>
                                  ) : (
                                    <Button
                                      variant="outline"
                                      size="sm"
                                      onClick={() => handleQuickAssign(offering.id)}
                                      className="text-blue-600 hover:text-blue-800"
                                    >
                                      <Plus className="h-4 w-4 mr-1" />
                                      Assign
                                    </Button>
                                  )}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    )}
                  </div>
                ))}
                
                {/* Show More/Less Button */}
                {filteredCourseGroups.length > 3 && (
                  <div className="flex justify-center pt-4">
                    <Button
                      variant="outline"
                      onClick={() => setShowAllCourses(!showAllCourses)}
                      className={getRoleBasedColors().buttonOutline}
                    >
                      {showAllCourses ? (
                        <>
                          <ChevronUp className={`h-4 w-4 mr-2 ${getRoleBasedColors().icon}`} />
                          Show Less
                        </>
                      ) : (
                        <>
                          <ChevronDown className={`h-4 w-4 mr-2 ${getRoleBasedColors().icon}`} />
                          Show {filteredCourseGroups.length - 3} More Courses
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            )}

            {/* Assign Instructor Dialog */}
            <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
              <DialogContent className="sm:max-w-md">
                <DialogHeader>
                  <DialogTitle>Assign Instructor to Course</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm font-medium">Instructor</label>
                    <Select value={selectedInstructor} onValueChange={setSelectedInstructor}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select an instructor" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableInstructors.map((instructor) => (
                          <SelectItem key={instructor.id} value={instructor.id}>
                            {instructor.preferredName || `${instructor.legalFirst} ${instructor.legalLast}`} ({instructor.ubcEmail})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex justify-end gap-2">
                    <Button variant="outline" onClick={() => setShowAssignDialog(false)}>
                      Cancel
                    </Button>
                    <Button onClick={handleAssignInstructor} disabled={isAssigning}>
                      {isAssigning ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin mr-2" />
                          Assigning...
                        </>
                      ) : (
                        'Assign'
                      )}
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </AccordionDetails>
      </Accordion>
    </div>
  );
} 