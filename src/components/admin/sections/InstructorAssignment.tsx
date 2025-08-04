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
import { Loader2, Plus, Trash2, User, BookOpen } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';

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

interface InstructorAssignmentProps {
  preselectedCourseId?: string;
  preselectedTermCode?: string;
  onInstructorAssigned?: () => void;
}

export default function InstructorAssignment({ 
  preselectedCourseId, 
  preselectedTermCode, 
  onInstructorAssigned 
}: InstructorAssignmentProps = {}) {
  const [assignments, setAssignments] = useState<InstructorAssignment[]>([]);
  const [availableInstructors, setAvailableInstructors] = useState<Instructor[]>([]);
  const [availableOfferings, setAvailableOfferings] = useState<CourseOffering[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isAssigning, setIsAssigning] = useState(false);
  const [showAssignDialog, setShowAssignDialog] = useState(false);
  const [selectedInstructor, setSelectedInstructor] = useState<string>('');
  const [selectedOffering, setSelectedOffering] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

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

      const [assignmentsRes, instructorsRes, offeringsRes] = await Promise.all([
        fetch('/api/admin/instructors', { headers }),
        fetch('/api/admin/instructors/available', { headers }),
        fetch('/api/admin/offerings', { headers }),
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

      // If we have preselected course and term, find the matching offering and open dialog
      if (preselectedCourseId && preselectedTermCode) {
        const matchingOffering = offeringsData.find((offering: CourseOffering) => 
          offering.courseId === preselectedCourseId && offering.term.code === preselectedTermCode
        );
        
        if (matchingOffering) {
          setSelectedOffering(matchingOffering.id);
          setShowAssignDialog(true);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [preselectedCourseId, preselectedTermCode]);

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

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <User className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold">Instructor Assignments</h3>
        </div>
        <Dialog open={showAssignDialog} onOpenChange={setShowAssignDialog}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              Assign Instructor
            </Button>
          </DialogTrigger>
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
              <div>
                <label className="text-sm font-medium">Course Offering</label>
                <Select value={selectedOffering} onValueChange={setSelectedOffering}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a course offering" />
                  </SelectTrigger>
                  <SelectContent>
                    {availableOfferings.map((offering) => (
                      <SelectItem key={offering.id} value={offering.id}>
                        {offering.course.subject} {offering.course.number} - {offering.course.title} (Section {offering.section}, {offering.term.code})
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

      {/* Assignments Table */}
      {assignments.length === 0 ? (
        <div className="text-center py-8 text-gray-500">
          <BookOpen className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p>No instructor assignments found</p>
          <p className="text-sm">Click "Assign Instructor" to create your first assignment</p>
        </div>
      ) : (
        <div className="border rounded-lg">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Instructor</TableHead>
                <TableHead>Course</TableHead>
                <TableHead>Section</TableHead>
                <TableHead>Term</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {assignments.map((assignment) => (
                <TableRow key={assignment.instructorId}>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {assignment.userPreferredName || `${assignment.userFirstName} ${assignment.userLastName}`}
                      </div>
                      <div className="text-sm text-gray-500">{assignment.userEmail}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div>
                      <div className="font-medium">
                        {assignment.courseSubject} {assignment.courseNumber}
                      </div>
                      <div className="text-sm text-gray-500">{assignment.courseTitle}</div>
                    </div>
                  </TableCell>
                  <TableCell>{assignment.offeringSection}</TableCell>
                  <TableCell>{assignment.termCode}</TableCell>
                  <TableCell>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      assignment.offeringStatus === 'open' ? 'bg-green-100 text-green-800' :
                      assignment.offeringStatus === 'closed' ? 'bg-red-100 text-red-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {assignment.offeringStatus}
                    </span>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleRemoveAssignment(assignment.instructorId)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
} 