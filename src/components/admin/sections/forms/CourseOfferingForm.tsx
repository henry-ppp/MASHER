import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { courses, terms, courseOfferings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';
import { useState, useEffect } from 'react';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type OfferingStatus = typeof offeringStatusEnum.enumValues[number];

interface CourseOfferingFormProps {
  formData: Partial<CourseOffering>;
  setFormData: (data: Partial<CourseOffering>) => void;
  onSubmit: (data: Partial<CourseOffering>) => Promise<void>;
  courses: Course[];
  terms: Term[];
  lockCourse?: boolean;
  lockedCourseId?: string;
  error?: string | null;
  existingOfferings?: CourseOffering[];
}

export default function CourseOfferingForm({ 
  formData, 
  setFormData, 
  onSubmit, 
  courses, 
  terms, 
  lockCourse = false, 
  lockedCourseId,
  error,
  existingOfferings = []
}: CourseOfferingFormProps) {
  const [validationError, setValidationError] = useState<string | null>(null);

  // Ensure courseId is set when course is locked
  useEffect(() => {
    if (lockCourse && lockedCourseId && !formData.courseId) {
      setFormData({ ...formData, courseId: lockedCourseId });
    }
  }, [lockCourse, lockedCourseId, formData.courseId, setFormData]);

  const validateForm = (): boolean => {
    setValidationError(null);

    // If course is locked, ensure courseId is set for validation
    const dataToValidate = { ...formData };
    if (lockCourse && lockedCourseId && !dataToValidate.courseId) {
      dataToValidate.courseId = lockedCourseId;
    }

    // Validate required fields
    if (!dataToValidate.courseId) {
      setValidationError('Course is required');
      return false;
    }
    if (!dataToValidate.termId) {
      setValidationError('Term is required');
      return false;
    }
    if (!dataToValidate.section) {
      setValidationError('Section is required');
      return false;
    }
    if (dataToValidate.seats === undefined || dataToValidate.seats === null) {
      setValidationError('Seats is required');
      return false;
    }
    if (!dataToValidate.startDate) {
      setValidationError('Start date is required');
      return false;
    }
    if (!dataToValidate.endDate) {
      setValidationError('End date is required');
      return false;
    }

    // Validate seats is within valid range and is a valid option
    const validSeats = [30, 60, 90, 120, 150, 180, 220, 300, 350, 400];
    if (dataToValidate.seats < 0 || dataToValidate.seats > 400) {
      setValidationError('Seats must be between 0 and 400');
      return false;
    }
    if (!validSeats.includes(dataToValidate.seats)) {
      setValidationError('Please select a valid number of seats from the dropdown');
      return false;
    }

    // Validate start date is not after end date
    if (dataToValidate.startDate && dataToValidate.endDate) {
      const startDate = new Date(dataToValidate.startDate);
      const endDate = new Date(dataToValidate.endDate);
      if (startDate > endDate) {
        setValidationError('Start date cannot be after end date');
        return false;
      }
    }

    // Check for duplicate sections (same course, term, section combination)
    const duplicateOffering = existingOfferings.find(offering => 
      offering.courseId === dataToValidate.courseId &&
      offering.termId === dataToValidate.termId &&
      offering.section === dataToValidate.section &&
      offering.id !== dataToValidate.id // Exclude current offering when editing
    );

    if (duplicateOffering) {
      setValidationError('An offering with this course, term, and section already exists');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // If course is locked, ensure courseId is set
    const submitData = { ...formData };
    if (lockCourse && lockedCourseId && !submitData.courseId) {
      submitData.courseId = lockedCourseId;
    }
    
    if (!validateForm()) {
      return;
    }
    
    // Remove ID for new offerings
    if (!submitData.id) {
      delete submitData.id;
    }
    
    try {
      await onSubmit(submitData);
    } catch (error) {
      console.error('Error in onSubmit:', error);
      throw error;
    }
  };

  return (
    <form className="space-y-4" onSubmit={handleSubmit}>
      {(error || validationError) && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4 mb-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <p className="text-sm text-red-800">{error || validationError}</p>
            </div>
          </div>
        </div>
      )}
      <div className="space-y-2">
        <Label htmlFor="courseId" className="block text-sm font-medium text-gray-700">Course</Label>
        <div className="relative rounded-md shadow-sm">
                      <Select
              value={lockCourse ? lockedCourseId || '' : formData.courseId || ''}
              onValueChange={(value) => {
                if (!lockCourse) setFormData({ ...formData, courseId: value });
              }}
              disabled={lockCourse}
            >
            <SelectTrigger disabled={lockCourse}>
              <SelectValue placeholder="Select a course" />
            </SelectTrigger>
            <SelectContent>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id} disabled={lockCourse && course.id !== lockedCourseId}>
                  {course.subject} {course.number} - {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="termId" className="block text-sm font-medium text-gray-700">Term</Label>
        <div className="relative rounded-md shadow-sm">
          <Select
            value={formData.termId || ''}
            onValueChange={(value) => {
              const selectedTerm = terms.find(term => term.id === value);
              setFormData({ 
                ...formData, 
                termId: value,
                startDate: selectedTerm?.startDate ? new Date(selectedTerm.startDate).toISOString().split('T')[0] : '',
                endDate: selectedTerm?.endDate ? new Date(selectedTerm.endDate).toISOString().split('T')[0] : ''
              });
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a term" />
            </SelectTrigger>
            <SelectContent>
              {terms.map((term) => (
                <SelectItem key={term.id} value={term.id}>
                  {term.name} ({term.code})
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="section" className="block text-sm font-medium text-gray-700">Section</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="section"
              value={formData.section || ''}
              onChange={(e) => setFormData({ ...formData, section: e.target.value })}
              placeholder="e.g., 101"
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="seats" className="block text-sm font-medium text-gray-700">Seats</Label>
          <div className="relative rounded-md shadow-sm">
            <Select
              value={formData.seats?.toString() || ''}
              onValueChange={(value) => setFormData({ ...formData, seats: parseInt(value) || 0 })}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select number of seats" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="30">30 seats</SelectItem>
                <SelectItem value="60">60 seats</SelectItem>
                <SelectItem value="90">90 seats</SelectItem>
                <SelectItem value="120">120 seats</SelectItem>
                <SelectItem value="150">150 seats</SelectItem>
                <SelectItem value="180">180 seats</SelectItem>
                <SelectItem value="220">220 seats</SelectItem>
                <SelectItem value="300">300 seats</SelectItem>
                <SelectItem value="350">350 seats</SelectItem>
                <SelectItem value="400">400 seats</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date (Term Start)</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="startDate"
              type="date"
              value={formData.startDate || ''}
              readOnly
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 text-gray-600 cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date (Term End)</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="endDate"
              type="date"
              value={formData.endDate || ''}
              readOnly
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-gray-50 text-gray-600 cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="status" className="block text-sm font-medium text-gray-700">Status</Label>
        <div className="relative rounded-md shadow-sm">
          <Select
            value={formData.status || 'draft'}
            onValueChange={(value) => setFormData({ ...formData, status: value as CourseOffering['status'] })}
          >
            <SelectTrigger>
              <SelectValue placeholder="Select a status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="draft">Draft</SelectItem>
              <SelectItem value="open">Open</SelectItem>
              <SelectItem value="closed">Closed</SelectItem>
              <SelectItem value="archived">Archived</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="syllabusUrl" className="block text-sm font-medium text-gray-700">Syllabus URL</Label>
        <div className="relative rounded-md shadow-sm">
          <Input
            id="syllabusUrl"
            value={formData.syllabusUrl || ''}
            onChange={(e) => setFormData({ ...formData, syllabusUrl: e.target.value })}
            placeholder="https://..."
            className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
          />
        </div>
      </div>
      <div className="flex justify-end">
        <Button type="submit" className="bg-indigo-600 hover:bg-indigo-700 text-white">
          {formData.id ? 'Update Offering' : 'Create Offering'}
        </Button>
      </div>
    </form>
  );
} 