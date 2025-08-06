import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { ChevronDown, ChevronRight, Plus, Pencil, Trash2, Search } from 'lucide-react';
import { Input } from '@/components/ui/input';
import CourseForm from './forms/CourseForm';
import CourseOfferingForm from './forms/CourseOfferingForm';
import CourseMeetingForm from './forms/CourseMeetingForm';
import { courses, terms, courseOfferings, courseMeetings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';
import { ConfirmationDialog } from '@/components/ui/confirmation-dialog';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type CourseMeeting = InferModel<typeof courseMeetings>;
type OfferingStatus = typeof offeringStatusEnum.enumValues[number];

interface CourseWithRelations extends Course {
  offerings: Array<CourseOfferingWithRelations>;
}

interface CourseOfferingWithRelations extends CourseOffering {
  course: Course;
  term?: Term;
  meetings: Array<{
    id: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
  }>;
}

interface CourseHierarchyProps {
  courses: CourseWithRelations[];
  terms: Term[];
  onAddCourse: (course: Partial<Course>) => void;
  onAddOffering: (offering: Partial<CourseOffering>) => void;
  onAddMeeting: (meeting: Partial<{ offeringId: string | null; dayOfWeek: number; startTime: string; endTime: string }>) => void;
  onEditCourse: (course: Partial<Course>) => void;
  onEditOffering: (offering: Partial<CourseOffering>) => void;
  onEditMeeting: (meeting: Partial<{ id: string; offeringId: string | null; dayOfWeek: number; startTime: string; endTime: string }>) => void;
  onDeleteCourse: (courseId: string) => void;
  onDeleteOffering: (offeringId: string) => void;
  onDeleteMeeting: (meetingId: string) => void;
}

export default function CourseHierarchy({
  courses,
  terms,
  onAddCourse,
  onAddOffering,
  onAddMeeting,
  onEditCourse,
  onEditOffering,
  onEditMeeting,
  onDeleteCourse,
  onDeleteOffering,
  onDeleteMeeting,
}: CourseHierarchyProps) {
  const [expandedCourses, setExpandedCourses] = useState<Set<string>>(new Set());
  const [expandedOfferings, setExpandedOfferings] = useState<Set<string>>(new Set());
  const [expandedMeetings, setExpandedMeetings] = useState<Set<string>>(new Set());
  const [showCourseForm, setShowCourseForm] = useState(false);
  const [showOfferingForm, setShowOfferingForm] = useState(false);
  const [showMeetingForm, setShowMeetingForm] = useState(false);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [selectedOffering, setSelectedOffering] = useState<CourseOfferingWithRelations | null>(null);
  const [selectedMeeting, setSelectedMeeting] = useState<CourseMeeting | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [offeringFormData, setOfferingFormData] = useState<Partial<CourseOffering>>({});
  const [meetingFormData, setMeetingFormData] = useState<Partial<CourseMeeting>>({});
  const [searchQuery, setSearchQuery] = useState('');
  const [confirmationDialog, setConfirmationDialog] = useState({
    open: false,
    title: '',
    description: '',
    onConfirm: () => {},
  });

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

  const handleAddCourse = async (course: Partial<Course>) => {
    try {
      const { id, ...courseData } = course;
      await onAddCourse(courseData);
      setShowCourseForm(false);
      setSelectedCourse(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add course');
      throw err; // Re-throw so the form stays open
    }
  };

  const handleAddOffering = async (offering: Partial<CourseOffering>) => {
    try {
      const { id, ...offeringData } = offering;
      
      // Only set courseId if it's not already provided in the form data
      if (!offeringData.courseId && selectedCourse) {
        offeringData.courseId = selectedCourse.id;
      }
      
      await onAddOffering(offeringData);
      setShowOfferingForm(false);
      setSelectedCourse(null);
      setOfferingFormData({});
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add offering');
      throw err; // Re-throw so the form stays open
    }
  };

  const handleAddMeeting = async (meeting: Partial<{ offeringId: string | null; dayOfWeek: number; startTime: string; endTime: string }>) => {
    try {
      await onAddMeeting(meeting);
      setShowMeetingForm(false);
      setSelectedOffering(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add meeting');
    }
  };

  const handleEditCourse = async (course: Partial<Course>) => {
    try {
      await onEditCourse(course);
      setShowCourseForm(false);
      setSelectedCourse(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to edit course');
      throw err; // Re-throw so the form stays open
    }
  };

  const handleEditOffering = async (offering: Partial<CourseOffering>) => {
    try {
      await onEditOffering(offering);
      setShowOfferingForm(false);
      setSelectedOffering(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to edit offering');
      throw err; // Re-throw so the form stays open
    }
  };

  const handleEditMeeting = async (meeting: Partial<{ id: string; offeringId: string | null; dayOfWeek: number; startTime: string; endTime: string }>) => {
    try {
      await onEditMeeting(meeting);
      setShowMeetingForm(false);
      setSelectedMeeting(null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to edit meeting');
    }
  };

  const handleDeleteCourse = async (courseId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course',
      description: 'Are you sure you want to delete this course? This action cannot be undone.',
      onConfirm: async () => {
        try {
          await onDeleteCourse(courseId);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to delete course');
          throw err; // Re-throw so the dialog stays open
        }
      },
    });
  };

  const handleDeleteOffering = async (offeringId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course Offering',
      description: 'Are you sure you want to delete this offering? This action cannot be undone.',
      onConfirm: async () => {
        try {
          await onDeleteOffering(offeringId);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to delete offering');
          throw err; // Re-throw so the dialog stays open
        }
      },
    });
  };

  const handleDeleteMeeting = async (meetingId: string) => {
    setConfirmationDialog({
      open: true,
      title: 'Delete Course Meeting',
      description: 'Are you sure you want to delete this meeting? This action cannot be undone.',
      onConfirm: async () => {
        try {
          await onDeleteMeeting(meetingId);
          setError(null);
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Failed to delete meeting');
          throw err; // Re-throw so the dialog stays open
        }
      },
    });
  };

  const filteredCourses = courses
    .filter((course) => {
      const searchLower = searchQuery.toLowerCase();
      const courseMatch = 
        course.subject.toLowerCase().includes(searchLower) ||
        course.number.toLowerCase().includes(searchLower) ||
        course.title.toLowerCase().includes(searchLower) ||
        (course.description?.toLowerCase().includes(searchLower) ?? false);

      if (courseMatch) return true;

      // If no direct course match, check offerings
      return course.offerings.some((offering) => {
        const term = offering.term;
        return (
          offering.section.toLowerCase().includes(searchLower) ||
          (term?.code.toLowerCase().includes(searchLower) ?? false) ||
          (term?.name.toLowerCase().includes(searchLower) ?? false)
        );
      });
    })
    .sort((a, b) => {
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

  let tagColor = 'bg-blue-100 text-blue-800 border border-blue-200';
  if (typeof window !== 'undefined') {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    if (user.roles?.includes('super_admin')) tagColor = 'bg-purple-200 text-purple-700 border border-purple-300';
    else if (user.roles?.includes('admin')) tagColor = 'bg-pink-100 text-pink-700 border border-pink-200';
    else if (user.roles?.includes('ta_scheduler')) tagColor = 'bg-orange-100 text-orange-700 border border-orange-200';
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative" role="alert">
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Course Hierarchy</h2>
        <Button onClick={() => {
          setSelectedCourse(null);
          setShowCourseForm(true);
        }}>
          <Plus className="w-4 h-4 mr-2" />
          Add Course
        </Button>
      </div>

      <div className="relative">
        <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search courses, offerings, or terms..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-8"
        />
      </div>

      <div className="space-y-2">
        {filteredCourses.map((course) => (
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
                    {/* Offerings as tags */}
                    {course.offerings.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-1">
                        {course.offerings.map(offering => (
                          <span key={offering.id} className={`inline-block px-2 py-0.5 text-xs font-medium rounded-full ${tagColor}`}>
                            Section {offering.section}
                          </span>
                        ))}
                      </div>
                    )}
                    {course.offerings.length === 0 && (
                      <span className="inline-block mt-1 px-2 py-0.5 text-xs font-medium rounded-full bg-gray-200 text-gray-500">No offerings</span>
                    )}
                  </div>
                </div>
                <div className="flex space-x-2">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedCourse(course);
                      setShowCourseForm(true);
                    }}
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setSelectedCourse(course);
                      setSelectedOffering(null);
                      setOfferingFormData({ courseId: course.id });
                      setShowOfferingForm(true);
                    }}
                    className="h-8 w-8 p-0 hover:bg-gray-100"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => handleDeleteCourse(course.id)}
                    className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>

            {expandedCourses.has(course.id) && (
              <CardContent className="p-4 pt-0">
                <div className="space-y-2">
                  {course.offerings.map((offering) => (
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
                                Section {offering.section} - {offering.term?.code || 'No Term'} ({offering.status})
                              </div>
                              <div className="text-sm text-gray-500">
                                {offering.seats} seats
                              </div>
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedOffering(offering);
                                setSelectedCourse(null);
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
                              className="h-8 w-8 p-0 hover:bg-gray-100"
                            >
                              <Pencil className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setSelectedOffering(offering);
                                setShowMeetingForm(true);
                              }}
                              className="h-8 w-8 p-0 hover:bg-gray-100"
                            >
                              <Plus className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDeleteOffering(offering.id)}
                              className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardHeader>

                      {expandedOfferings.has(offering.id) && (
                        <CardContent className="p-4 pt-0">
                          <div className="space-y-2">
                            {offering.meetings.map((meeting) => (
                              <Card key={meeting.id} className="ml-8">
                                <CardHeader className="p-4">
                                  <div className="flex items-center justify-between">
                                    <div className="flex items-center space-x-2">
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
                                    <div className="flex space-x-2">
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => {
                                          setSelectedMeeting(meeting);
                                          setShowMeetingForm(true);
                                        }}
                                        className="h-8 w-8 p-0 hover:bg-gray-100"
                                      >
                                        <Pencil className="h-4 w-4" />
                                      </Button>
                                      <Button
                                        variant="ghost"
                                        size="icon"
                                        onClick={() => handleDeleteMeeting(meeting.id)}
                                        className="h-8 w-8 p-0 hover:bg-red-50 hover:text-red-600"
                                      >
                                        <Trash2 className="h-4 w-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </CardHeader>
                              </Card>
                            ))}
                          </div>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </CardContent>
            )}
          </Card>
        ))}
      </div>

      <Dialog open={showCourseForm} onOpenChange={setShowCourseForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedCourse ? 'Edit Course' : 'Add Course'}</DialogTitle>
          </DialogHeader>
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
        </DialogContent>
      </Dialog>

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
                console.error('Error in CourseHierarchy onSubmit:', error);
              }
            }}
            courses={courses}
            terms={terms}
            lockCourse={!!selectedCourse || !!selectedOffering}
            lockedCourseId={selectedOffering ? selectedOffering.courseId : selectedCourse?.id}
            existingOfferings={courses.flatMap(c => c.offerings)}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={showMeetingForm} onOpenChange={setShowMeetingForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{selectedMeeting ? 'Edit Meeting' : 'Add Meeting'}</DialogTitle>
          </DialogHeader>
          <CourseMeetingForm
            onSubmit={selectedMeeting ? handleEditMeeting : handleAddMeeting}
            onCancel={() => {
              setShowMeetingForm(false);
              setSelectedMeeting(null);
            }}
            offerings={courses.flatMap(c => c.offerings.map(o => ({
              id: o.id,
              course: {
                subject: c.subject,
                number: c.number,
                title: c.title
              },
              term: o.term ? { code: o.term.code } : undefined
            })))}
            initialData={selectedMeeting || undefined}
          />
        </DialogContent>
      </Dialog>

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
  );
} 