import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { courses, terms, courseOfferings } from '@/db/schema/academic';
import { offeringStatusEnum } from '@/db/schema/enums';
import type { InferModel } from 'drizzle-orm';
import { useState } from 'react';

type Course = InferModel<typeof courses>;
type Term = InferModel<typeof terms>;
type CourseOffering = InferModel<typeof courseOfferings>;
type OfferingStatus = typeof offeringStatusEnum.enumValues[number];

interface CourseOfferingFormProps {
  formData: Partial<CourseOffering>;
  setFormData: (data: Partial<CourseOffering>) => void;
  onSubmit: (data: Partial<CourseOffering>) => void;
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

  const validateForm = (): boolean => {
    setValidationError(null);

    // Validate required fields
    if (!formData.courseId) {
      setValidationError('Course is required');
      return false;
    }
    if (!formData.termId) {
      setValidationError('Term is required');
      return false;
    }
    if (!formData.section) {
      setValidationError('Section is required');
      return false;
    }
    if (formData.seats === undefined || formData.seats === null) {
      setValidationError('Seats is required');
      return false;
    }
    if (!formData.startDate) {
      setValidationError('Start date is required');
      return false;
    }
    if (!formData.endDate) {
      setValidationError('End date is required');
      return false;
    }

    // Validate seats is not negative
    if (formData.seats < 0) {
      setValidationError('Seats cannot be negative');
      return false;
    }

    // Validate start date is not after end date
    if (formData.startDate && formData.endDate) {
      const startDate = new Date(formData.startDate);
      const endDate = new Date(formData.endDate);
      if (startDate > endDate) {
        setValidationError('Start date cannot be after end date');
        return false;
      }
    }

    // Check for duplicate sections (same course, term, section combination)
    const duplicateOffering = existingOfferings.find(offering => 
      offering.courseId === formData.courseId &&
      offering.termId === formData.termId &&
      offering.section === formData.section &&
      offering.id !== formData.id // Exclude current offering when editing
    );

    if (duplicateOffering) {
      setValidationError('An offering with this course, term, and section already exists');
      return false;
    }

    return true;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    const submitData = { ...formData };
    // Remove ID for new offerings
    if (!formData.id) {
      delete submitData.id;
    }
    console.log('Form data before submission:', submitData);
    onSubmit(submitData);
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
            value={lockCourse ? lockedCourseId : formData.courseId}
            onValueChange={(value) => {
              if (!lockCourse) setFormData({ ...formData, courseId: value });
            }}
            disabled={lockCourse}
          >
            <SelectTrigger className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out" disabled={lockCourse}>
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
              setFormData({ ...formData, termId: value });
            }}
          >
            <SelectTrigger className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out">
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
            <Input
              id="seats"
              type="number"
              min="0"
              value={formData.seats || ''}
              onChange={(e) => setFormData({ ...formData, seats: parseInt(e.target.value) || 0 })}
              placeholder="e.g., 30"
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="startDate" className="block text-sm font-medium text-gray-700">Start Date</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="startDate"
              type="date"
              value={formData.startDate || ''}
              onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
            />
          </div>
        </div>
        <div className="space-y-2">
          <Label htmlFor="endDate" className="block text-sm font-medium text-gray-700">End Date</Label>
          <div className="relative rounded-md shadow-sm">
            <Input
              id="endDate"
              type="date"
              min={formData.startDate || undefined}
              value={formData.endDate || ''}
              onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
              required
              className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out"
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
            <SelectTrigger className="block w-full pl-3 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm transition duration-150 ease-in-out">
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