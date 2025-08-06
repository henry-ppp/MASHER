'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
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
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, ChevronDown, ChevronUp } from 'lucide-react';
import CourseForm from './forms/CourseForm';
import CourseOfferingForm from './forms/CourseOfferingForm';
import CourseMeetingForm from './forms/CourseMeetingForm';
import CourseTable from './tables/CourseTable';
import CourseOfferingTable from './tables/CourseOfferingTable';
import CourseMeetingTable from './tables/CourseMeetingTable';
import CourseHierarchy from './CourseHierarchy';
import InstructorAssignment from './InstructorAssignment';
import { AcademicCSVImport } from '@/components/admin/AcademicCSVImport';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type CourseMeeting = InferModel<typeof courseMeetings>;
type OfferingStatus = typeof offeringStatusEnum.enumValues[number];

// API response type that includes relations
interface CourseOfferingWithRelations {
  id: string;
  courseId: string;
  termId: string;
  section: string;
  seats: number;
  status: OfferingStatus;
  startDate: string | null;
  endDate: string | null;
  syllabusUrl: string | null;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date | null;
  course: Course;
  term: Term;
  meetings: CourseMeeting[];
}

// API response type for meetings with relations
interface CourseMeetingWithRelations extends CourseMeeting {
  offering: {
    course: {
      subject: string;
      number: string;
      title: string;
    };
    term: {
      code: string;
    };
    section: string;
  };
}

export default function AcademicManagement() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [terms, setTerms] = useState<Term[]>([]);
  const [offerings, setOfferings] = useState<CourseOfferingWithRelations[]>([]);
  const [meetings, setMeetings] = useState<CourseMeetingWithRelations[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const [meetingFormData, setMeetingFormData] = useState<Partial<CourseMeeting>>({
    offeringId: '',
    dayOfWeek: undefined,
    startTime: '',
    endTime: '',
  });
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [selectedMeeting, setSelectedMeeting] = useState<CourseMeeting | null>(null);
  const [showImport, setShowImport] = useState(false);
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [showOfferingForm, setShowOfferingForm] = useState(false);
  const [selectedOffering, setSelectedOffering] = useState<CourseOfferingWithRelations | null>(null);
  const [offeringFormData, setOfferingFormData] = useState<Partial<CourseOffering>>({});
  const [confirmationDialog, setConfirmationDialog] = useState({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

  const clearError = () => {
    setError(null);
  };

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

      const [coursesRes, termsRes, offeringsRes, meetingsRes] = await Promise.all([
        fetch('/api/admin/courses', { headers }),
        fetch('/api/admin/terms', { headers }),
        fetch('/api/admin/offerings', { headers }),
        fetch('/api/admin/meetings', { headers }),
      ]);

      if (!coursesRes.ok || !termsRes.ok || !offeringsRes.ok || !meetingsRes.ok) {
        throw new Error('Failed to fetch data');
      }

      const [coursesData, termsData, offeringsData, meetingsData] = await Promise.all([
        coursesRes.json(),
        termsRes.json(),
        offeringsRes.json(),
        meetingsRes.json(),
      ]);

      setCourses(coursesData);
      setTerms(termsData);
      setOfferings(offeringsData);
      setMeetings(meetingsData);
    } catch (error) {
      console.error('Error fetching data:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Get current user roles
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  // Get role-based color classes
  const getRoleBasedColors = () => {
    if (userRoles.includes('super_admin')) {
      return {
        bg: 'bg-purple-50',
        border: 'border-purple-200',
        title: 'text-purple-900',
        text: 'text-purple-700',
        button: 'bg-purple-600 hover:bg-purple-700 text-white',
        buttonOutline: 'border-purple-600 text-purple-600 hover:bg-purple-50',
        header: 'text-purple-900',
        tableHeader: 'bg-purple-50 text-purple-900',
        tableRow: 'hover:bg-purple-50',
        code: 'text-purple-600',
        badge: 'bg-purple-100 text-purple-800',
        gradient: 'from-purple-600 to-purple-700'
      };
    } else if (userRoles.includes('admin')) {
      return {
        bg: 'bg-pink-50',
        border: 'border-pink-200',
        title: 'text-pink-900',
        text: 'text-pink-700',
        button: 'bg-pink-600 hover:bg-pink-700 text-white',
        buttonOutline: 'border-pink-600 text-pink-600 hover:bg-pink-50',
        header: 'text-pink-900',
        tableHeader: 'bg-pink-50 text-pink-900',
        tableRow: 'hover:bg-pink-50',
        code: 'text-pink-600',
        badge: 'bg-pink-100 text-pink-800',
        gradient: 'from-pink-600 to-pink-700'
      };
    } else if (userRoles.includes('ta_scheduler')) {
      return {
        bg: 'bg-orange-50',
        border: 'border-orange-200',
        title: 'text-orange-900',
        text: 'text-orange-700',
        button: 'bg-orange-600 hover:bg-orange-700 text-white',
        buttonOutline: 'border-orange-600 text-orange-600 hover:bg-orange-50',
        header: 'text-orange-900',
        tableHeader: 'bg-orange-50 text-orange-900',
        tableRow: 'hover:bg-orange-50',
        code: 'text-orange-600',
        badge: 'bg-orange-100 text-orange-800',
        gradient: 'from-orange-600 to-orange-700'
      };
    } else {
      // Default fallback
      return {
        bg: 'bg-blue-50',
        border: 'border-blue-200',
        title: 'text-blue-900',
        text: 'text-blue-700',
        button: 'bg-blue-600 hover:bg-blue-700 text-white',
        buttonOutline: 'border-blue-600 text-blue-600 hover:bg-blue-50',
        header: 'text-blue-900',
        tableHeader: 'bg-blue-50 text-blue-900',
        tableRow: 'hover:bg-blue-50',
        code: 'text-blue-600',
        badge: 'bg-blue-100 text-blue-800',
        gradient: 'from-blue-600 to-blue-700'
      };
    }
  };

  const handleAddCourse = async (course: Partial<Course>) => {
    // Remove frontend duplicate check - let backend handle it
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(course)
      });

      if (!response.ok) {
        // Try to parse error from backend
        let errorMsg = 'Failed to add course';
        try {
          const data = await response.json();
          if (data?.error) errorMsg = data.error;
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
        }
        throw new Error(errorMsg);
      }

      await fetchData();
      // Clear any existing errors on success
      setError(null);
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error adding course:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
      throw error; // Re-throw so the form submission can catch it
    }
  };

  const handleEditCourse = async (course: Partial<Course>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/courses/${course.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(course)
      });

      if (!response.ok) {
        // Try to parse error from backend
        let errorMsg = 'Failed to edit course';
        try {
          const data = await response.json();
          if (data?.error) errorMsg = data.error;
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
        }
        throw new Error(errorMsg);
      }

      await fetchData();
      // Clear any existing errors on success
      setError(null);
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error editing course:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
      throw error; // Re-throw so the form submission can catch it
    }
  };

  const handleDeleteCourse = async (id: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course',
      description: 'Are you sure you want to delete this course? This action cannot be undone.',
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) throw new Error('No authentication token found');

          const response = await fetch(`/api/admin/courses/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            // Try to parse error from backend
            let errorMsg = 'Failed to delete course';
            try {
              const data = await response.json();
              if (data?.error) errorMsg = data.error;
            } catch (parseError) {
              console.error('Error parsing response:', parseError);
            }
            throw new Error(errorMsg);
          }

          await fetchData();
          
          // Notify other components that data has changed
          localStorage.setItem('academicDataChanged', Date.now().toString());
        } catch (error) {
          console.error('Error deleting course:', error);
          setError(error instanceof Error ? error.message : 'An error occurred');
          throw error; // Re-throw so the dialog stays open
        }
      },
    });
  };

  const handleAddTerm = async (term: Partial<Term>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch('/api/admin/terms', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(term)
      });

      if (!response.ok) {
        throw new Error('Failed to add term');
      }

      await fetchData();
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error adding term:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleEditTerm = async (term: Partial<Term>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/terms/${term.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(term)
      });

      if (!response.ok) {
        throw new Error('Failed to edit term');
      }

      await fetchData();
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error editing term:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleDeleteTerm = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/terms/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        throw new Error('Failed to delete term');
      }

      await fetchData();
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error deleting term:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleAddOffering = async (offering: Partial<CourseOffering>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      // Remove any ID from the offering data for new offerings
      const { id, ...offeringData } = offering;

      console.log('Adding new offering with data:', offeringData);

      const response = await fetch('/api/admin/offerings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(offeringData)
      });

      if (!response.ok) {
        // Try to parse error from backend
        let errorMsg = 'Failed to add offering';
        try {
          const data = await response.json();
          if (data?.error) errorMsg = data.error;
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
        }
        throw new Error(errorMsg);
      }

      await fetchData();
      // Clear any existing errors on success
      setError(null);
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error adding offering:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
      throw error; // Re-throw so the form submission can catch it
    }
  };

  const handleEditOffering = async (offering: Partial<CourseOffering>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      if (!offering.id) {
        throw new Error('Offering ID is required for editing');
      }

      console.log('Editing offering with data:', offering);

      const response = await fetch(`/api/admin/offerings/${offering.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...offering,
          id: offering.id // Ensure ID is included in the request body
        })
      });

      if (!response.ok) {
        // Try to parse error from backend
        let errorMsg = 'Failed to edit offering';
        try {
          const data = await response.json();
          if (data?.error) errorMsg = data.error;
        } catch (parseError) {
          console.error('Error parsing response:', parseError);
        }
        throw new Error(errorMsg);
      }

      await fetchData();
      // Clear any existing errors on success
      setError(null);
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error editing offering:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
      throw error; // Re-throw so the form submission can catch it
    }
  };

  const handleDeleteOffering = async (id: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course Offering',
      description: 'Are you sure you want to delete this offering? This action cannot be undone.',
      onConfirm: async () => {
        try {
          const token = localStorage.getItem('token');
          if (!token) throw new Error('No authentication token found');

          const response = await fetch(`/api/admin/offerings/${id}`, {
            method: 'DELETE',
            headers: {
              'Authorization': `Bearer ${token}`,
              'Content-Type': 'application/json'
            }
          });

          if (!response.ok) {
            // Try to parse error from backend
            let errorMsg = 'Failed to delete offering';
            try {
              const data = await response.json();
              if (data?.error) errorMsg = data.error;
            } catch (parseError) {
              console.error('Error parsing response:', parseError);
            }
            throw new Error(errorMsg);
          }

          await fetchData();
          
          // Notify other components that data has changed
          localStorage.setItem('academicDataChanged', Date.now().toString());
        } catch (error) {
          console.error('Error deleting offering:', error);
          setError(error instanceof Error ? error.message : 'An error occurred');
          throw error; // Re-throw so the dialog stays open
        }
      },
    });
  };

  const handleAddMeeting = async (meeting: Partial<CourseMeeting>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        setError('No authentication token found');
        return;
      }

      console.log('Sending meeting data:', meeting);

      const response = await fetch('/api/admin/meetings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify(meeting),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('Server response:', errorData);
        throw new Error(`Failed to add meeting: ${errorData}`);
      }

      await fetchData();
      setShowMeetingForm(false);
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error adding meeting:', error);
      setError(error instanceof Error ? error.message : 'Failed to add meeting');
    }
  };

  const handleEditMeeting = async (meeting: Partial<CourseMeeting>) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/meetings/${meeting.id}`, {
        method: 'PUT',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(meeting)
      });

      if (!response.ok) {
        throw new Error('Failed to edit meeting');
      }

      await fetchData();
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error editing meeting:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  const handleDeleteMeeting = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('No authentication token found');

      const response = await fetch(`/api/admin/meetings/${id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to delete meeting');
      }

      await fetchData();
      
      // Notify other components that data has changed
      localStorage.setItem('academicDataChanged', Date.now().toString());
    } catch (error) {
      console.error('Error deleting meeting:', error);
      setError(error instanceof Error ? error.message : 'An error occurred');
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  const roleColors = getRoleBasedColors();

  return (
    <div>
      <Accordion 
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
        className={!isExpanded ? roleColors.bg : ''}
      >
        <AccordionSummary
          expandIcon={<ArrowDropDownIcon sx={{ color: '#1f2937' }} />}
          aria-controls="academic-content"
          id="academic-header"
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
          {isExpanded && <div className={roleColors.bg + " absolute inset-0 rounded-t-lg"}></div>}
          <div className="relative z-10 flex items-start">
            <div className="flex flex-col">
              <div className="flex items-center gap-4">
                <Typography component="div" sx={{ fontWeight: 'bold', fontSize: '1.5rem', color: '#1f2937' }}>
                  Academic Management
                </Typography>
                <span className="text-gray-400">|</span>
                <Typography component="div" sx={{ fontSize: '0.875rem', color: '#6b7280' }}>
                  Manage courses, offerings, and meetings
                </Typography>
              </div>
            </div>
          </div>
        </AccordionSummary>
        
        <AccordionDetails sx={{ padding: '0', backgroundColor: 'white' }}>
          <div className="space-y-8 p-6 rounded-b-lg">

      <Tabs defaultValue="hierarchy">
        <TabsList>
          <TabsTrigger value="hierarchy">Course Hierarchy</TabsTrigger>
          <TabsTrigger value="courses">Courses</TabsTrigger>
          <TabsTrigger value="offerings">Offerings</TabsTrigger>
          <TabsTrigger value="meetings">Meetings</TabsTrigger>
        </TabsList>

        <TabsContent value="hierarchy">
          <CourseHierarchy
            courses={courses.map(course => ({
              ...course,
              offerings: offerings
                .filter(offering => offering.courseId === course.id)
                .map(offering => ({
                  ...offering,
                  meetings: meetings.filter(meeting => meeting.offeringId === offering.id),
                  term: terms.find(term => term.id === offering.termId)
                }))
            }))}
            terms={terms}
            onAddCourse={() => {
              setSelectedCourse(null);
              setShowCourseForm(true);
            }}
            onAddOffering={(course) => {
               const foundCourse = courses.find(c => c.id === course.id);
               setSelectedCourse(foundCourse || null);
               setSelectedOffering(null);
               setOfferingFormData({ courseId: foundCourse?.id });
               setShowOfferingForm(true);
            }}
            onAddMeeting={handleAddMeeting}
            onEditCourse={(course) => {
              setSelectedCourse(course as Course);
              setShowCourseForm(true);
            }}
            onEditOffering={(offering) => {
              setSelectedOffering(offering as any);
              setSelectedCourse(null); // ensure selectedCourse is not set when editing
              setOfferingFormData({
                id: offering.id,
                courseId: offering.courseId,
                termId: offering.termId,
                section: offering.section,
                seats: offering.seats,
                status: offering.status,
                startDate: offering.startDate,
                endDate: offering.endDate,
                syllabusUrl: offering.syllabusUrl
              });
              setShowOfferingForm(true);
            }}
            onEditMeeting={handleEditMeeting}
            onDeleteCourse={handleDeleteCourse}
            onDeleteOffering={handleDeleteOffering}
            onDeleteMeeting={handleDeleteMeeting}
          />
        </TabsContent>

        <TabsContent value="courses">
          <CourseTable
            courses={courses}
            onAdd={() => {
              setSelectedCourse(null);
              setShowCourseForm(true);
            }}
            onEdit={(course) => {
              setSelectedCourse(course as Course);
              setShowCourseForm(true);
            }}
            onDelete={handleDeleteCourse}
          />
        </TabsContent>

        <TabsContent value="offerings">
          <CourseOfferingTable
            offerings={offerings}
            courses={courses}
            terms={terms}
            onAdd={() => {
              setSelectedOffering(null);
              setOfferingFormData({});
              setShowOfferingForm(true);
            }}
            onEdit={(offering) => {
              setSelectedOffering(offering as any);
              setOfferingFormData({
                id: offering.id,
                courseId: offering.courseId,
                termId: offering.termId,
                section: offering.section,
                seats: offering.seats,
                status: offering.status,
                startDate: offering.startDate,
                endDate: offering.endDate,
                syllabusUrl: offering.syllabusUrl
              });
              setShowOfferingForm(true);
            }}
            onDelete={handleDeleteOffering}
          />
        </TabsContent>

        <TabsContent value="meetings">
          <CourseMeetingTable
            meetings={meetings}
            offerings={offerings}
            onAdd={() => {
              setSelectedMeeting(null);
              setShowMeetingForm(true);
            }}
            onEdit={(meeting) => {
              setSelectedMeeting(meeting);
              setShowMeetingForm(true);
            }}
            onDelete={handleDeleteMeeting}
          />
        </TabsContent>

      </Tabs>

      {/* Add/Edit Course Dialog (shared for both tabs) */}
      {showCourseForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">
              {selectedCourse ? 'Edit Course' : 'Add Course'}
            </h2>
            <CourseForm
              formData={selectedCourse || {}}
              setFormData={(data) => setSelectedCourse(data as Course)}
              error={error}
              existingCourses={courses}
              onSubmit={async (data) => {
                try {
                  if (data.id) {
                    await handleEditCourse(data);
                  } else {
                    await handleAddCourse(data);
                  }
                  // Only close form on success
                  setShowCourseForm(false);
                  setSelectedCourse(null);
                } catch (error) {
                  // Form stays open on error, error is already set by handleAddCourse/handleEditCourse
                  console.log('Form submission failed, keeping form open');
                }
              }}
            />
            <div className="flex justify-end mt-4">
              <Button variant="outline" onClick={() => {
                setShowCourseForm(false);
                setSelectedCourse(null);
              }}>Cancel</Button>
            </div>
          </div>
        </div>
      )}

      <Dialog open={showOfferingForm} onOpenChange={setShowOfferingForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedOffering ? 'Edit Offering' : 'Add Offering'}</DialogTitle>
          </DialogHeader>
          <CourseOfferingForm
            formData={offeringFormData}
            setFormData={setOfferingFormData}
            error={error}
            onSubmit={async (data) => {
              try {
                if (selectedOffering) {
                  await handleEditOffering(data);
                } else {
                  await handleAddOffering(data);
                }
                // Only close form on success
                setShowOfferingForm(false);
                setSelectedOffering(null);
                setOfferingFormData({});
                setSelectedCourse(null);
              } catch (error) {
                // Form stays open on error, error is already set by handleAddOffering/handleEditOffering
                console.log('Form submission failed, keeping form open');
              }
            }}
            courses={courses}
            terms={terms}
            lockCourse={!!selectedCourse || !!selectedOffering}
            lockedCourseId={selectedOffering ? selectedOffering.courseId : selectedCourse?.id}
            existingOfferings={offerings}
          />
        </DialogContent>
      </Dialog>

      {showMeetingForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">
              {selectedMeeting ? 'Edit Meeting' : 'Add Meeting'}
            </h2>
            <CourseMeetingForm
              onSubmit={selectedMeeting ? handleEditMeeting : handleAddMeeting}
              onCancel={() => {
                setShowMeetingForm(false);
                setSelectedMeeting(null);
              }}
              offerings={offerings}
              initialData={selectedMeeting || undefined}
            />
          </div>
        </div>
      )}

      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={() => setShowImport(!showImport)}
          className="flex items-center gap-2"
        >
          {showImport ? (
            <>
              <ChevronUp className="h-4 w-4" />
              Hide Bulk Import
            </>
          ) : (
            <>
              <ChevronDown className="h-4 w-4" />
              Show Bulk Import
            </>
          )}
        </Button>
      </div>

      {showImport && (
        <div className="mb-6 p-4 border rounded-lg bg-gray-50">
          <AcademicCSVImport />
        </div>
      )}

      {/* Confirmation Dialog */}
      <ConfirmationDialog
        open={confirmationDialog.open}
        onOpenChange={(open) => setConfirmationDialog(prev => ({ ...prev, open }))}
        title={confirmationDialog.title}
        description={confirmationDialog.description}
        onConfirm={confirmationDialog.onConfirm}
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
          </div>
        </AccordionDetails>
      </Accordion>
    </div>
  );
} 