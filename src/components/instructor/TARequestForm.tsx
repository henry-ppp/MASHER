'use client';

import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import { 
  Loader2, 
  Plus, 
  X, 
  AlertCircle, 
  AlertTriangle
} from 'lucide-react';

// Schema-compliant interfaces based on actual database fields
interface CourseOffering {
  id: string;
  section: string;
  seats: number;
  status: 'draft' | 'open' | 'closed' | 'archived';
  startDate: string | null;
  endDate: string | null;
  syllabusUrl: string | null;
  createdAt: string;
  updatedAt: string;
  course: {
    id: string;
    subject: string;
    number: string;
    title: string;
    description: string | null;
  };
  term: {
    id: string;
    code: string;
    name: string;
    startDate: string;
    endDate: string;
  };
}

interface TARequest {
  id: string;
  offeringId: string;
  status: 'draft' | 'submitted' | 'partially_filled' | 'filled' | 'cancelled';
  numberOfTAs: number;
  totalHours: number;
  requiredSkills: string[] | null;
  requestedAt: string;
  updatedAt: string;
  isDeleted: boolean;
  deletedAt: string | null;
}

// Schema-compliant form data - only fields that exist in taRequests table
interface TARequestFormData {
  offeringId: string;
  numberOfTAs: number;
  totalHours: number;
  requiredSkills: string[];
}

interface TARequestFormProps {
  onRequestsChange?: () => void; // Callback to notify parent of changes
}

const TARequestForm: React.FC<TARequestFormProps> = ({ onRequestsChange }) => {
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [courseOfferings, setCourseOfferings] = useState<CourseOffering[]>([]);
  const [currentSkill, setCurrentSkill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<TARequestFormData>({
    offeringId: '',
    numberOfTAs: 2,
    totalHours: 24,
    requiredSkills: [],
  });

  // Load instructor's course offerings and existing requests
  useEffect(() => {
    loadInstructorData();
  }, []);

  const loadInstructorData = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem('token');
      if (!token) {
        toast({
          title: 'Authentication Error',
          description: 'Please log in to access this feature.',
          variant: 'destructive',
        });
        return;
      }

      // Load instructor's course offerings
      const offeringsResponse = await fetch('/api/instructor/offerings', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (offeringsResponse.ok) {
        const offerings = await offeringsResponse.json();
        setCourseOfferings(offerings);
      } else {
        const error = await offeringsResponse.json();
        toast({
          title: 'Error Loading Offerings',
          description: error.error || 'Failed to load course offerings',
          variant: 'destructive',
        });
      }



    } catch (error) {
      console.error('Error loading instructor data:', error);
      toast({
        title: 'Network Error',
        description: 'Failed to load your data. Please check your connection and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    // Required field validation
    if (!formData.offeringId) {
      errors.offeringId = 'Please select a course offering';
    }

    // Validate number of TAs (1-10 as per schema constraints)
    if (formData.numberOfTAs < 1 || formData.numberOfTAs > 10) {
      errors.numberOfTAs = 'Number of TAs must be between 1 and 10';
    }

    // Validate total hours (1-200 as per schema constraints)
    console.log('DEBUG: formData.totalHours in validateForm:', formData.totalHours);
    if (formData.totalHours < 1 || formData.totalHours > 200) {
      errors.totalHours = 'Total hours must be between 1 and 200';
    }

    // Validate required skills
    if (formData.requiredSkills.length === 0) {
      errors.requiredSkills = 'Please add at least one required skill';
    }



    // Validate course offering is still open for requests
    const selectedOffering = courseOfferings.find(off => off.id === formData.offeringId);
    if (selectedOffering && selectedOffering.status !== 'open') {
      errors.offeringId = `This course offering is ${selectedOffering.status} and not accepting TA requests`;
    }

    // Term date validation is handled in the dropdown filter
    // Only offerings with active terms are shown in the dropdown

    // Validate skill length and duplicates
    const uniqueSkills = new Set(formData.requiredSkills);
    if (uniqueSkills.size !== formData.requiredSkills.length) {
      errors.requiredSkills = 'Duplicate skills are not allowed';
    }

    formData.requiredSkills.forEach(skill => {
      if (skill.length > 50) {
        errors.requiredSkills = 'Skills must be 50 characters or less';
      }
      if (skill.trim().length === 0) {
        errors.requiredSkills = 'Skills cannot be empty';
      }
    });

    setValidationErrors(errors);
    console.log('Validation errors:', errors); // DEBUG
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast({
        title: 'Validation Error',
        description: 'Please fix the errors in the form before submitting.',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('/api/instructor/ta-requests', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          status: 'submitted' // Submit directly as submitted, not draft
        }),
      });

      if (response.ok) {
        const result = await response.json();
        
        // Reset form
        resetForm();

        // Notify parent component of changes
        onRequestsChange?.();

        toast({
          title: 'Success',
          description: 'TA request submitted successfully! You can view it in your history.',
        });

        // Redirect to history page after successful submission
        setTimeout(() => {
          window.location.href = '/instructor/history';
        }, 1500);
      } else {
        const error = await response.json();
        toast({
          title: 'Submission Error',
          description: error.error || 'Failed to submit TA request',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error submitting TA request:', error);
      toast({
        title: 'Network Error',
        description: 'Failed to submit TA request. Please check your connection and try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };



  const resetForm = () => {
    setFormData({
      offeringId: '',
      numberOfTAs: 2,
      totalHours: 24,
      requiredSkills: [],
    });
    setValidationErrors({});
    setCurrentSkill('');
  };

  const addSkill = () => {
    const trimmedSkill = currentSkill.trim();
    if (trimmedSkill && !formData.requiredSkills.includes(trimmedSkill)) {
      if (formData.requiredSkills.length >= 10) {
        toast({
          title: 'Too Many Skills',
          description: 'You can add a maximum of 10 skills',
          variant: 'destructive',
        });
        return;
      }
      setFormData(prev => ({
        ...prev,
        requiredSkills: [...prev.requiredSkills, trimmedSkill],
      }));
      setCurrentSkill('');
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      requiredSkills: prev.requiredSkills.filter(skill => skill !== skillToRemove),
    }));
  };

  const getSelectedOffering = () => {
    return courseOfferings.find(off => off.id === formData.offeringId);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
        <span className="ml-2">Loading your course offerings...</span>
      </div>
    );
  }

  return (
    <div className="w-full px-2 pt-2 pb-6 space-y-6">

      {/* TA Request Form */}
      <Card className="w-full max-w-none">
        <CardHeader className="w-full">
          <CardTitle>
            New TA Request
          </CardTitle>
          <CardDescription>
            Fill out the form below to request Teaching Assistants for your course
          </CardDescription>
        </CardHeader>
        <CardContent className="w-full px-8">
          <form onSubmit={handleSubmit} className="space-y-6 w-full">
            {/* Course Offering Selection */}
            <div className="space-y-2 w-full">
              <Label htmlFor="offeringId">Course Offering *</Label>
              <Select
                value={formData.offeringId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, offeringId: value }))}
                disabled={courseOfferings.filter(offering => {
                  if (offering.status !== 'open') return false;
                  const termEndDate = new Date(offering.term.endDate);
                  const now = new Date();
                  return termEndDate > now;
                }).length === 0}
              >
                <SelectTrigger className={`${validationErrors.offeringId ? 'border-red-500' : ''} ${courseOfferings.filter(offering => {
                  if (offering.status !== 'open') return false;
                  const termEndDate = new Date(offering.term.endDate);
                  const now = new Date();
                  return termEndDate > now;
                }).length === 0 ? 'bg-gray-100 text-gray-500' : ''}`}>
                  <SelectValue placeholder={
                    courseOfferings.filter(offering => {
                      if (offering.status !== 'open') return false;
                      const termEndDate = new Date(offering.term.endDate);
                      const now = new Date();
                      return termEndDate > now;
                    }).length === 0 ? "No courses assigned" : "Select a course offering"
                  } />
                </SelectTrigger>
                <SelectContent>
                  {courseOfferings
                    .filter(offering => {
                      // Check if offering is open
                      if (offering.status !== 'open') return false;
                      
                      // Check if term has not ended (using Docker TZ timezone)
                      const termEndDate = new Date(offering.term.endDate);
                      const now = new Date();
                      return termEndDate > now;
                    })
                    .map((offering) => {
                      const termEndDate = new Date(offering.term.endDate);
                      const now = new Date();
                      const daysUntilEnd = Math.ceil((termEndDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
                      
                      return (
                        <SelectItem key={offering.id} value={offering.id}>
                          {offering.course.subject} {offering.course.number} - {offering.course.title} ({offering.section}) - {offering.term.code}
                          {daysUntilEnd > 0 && (
                            <span className="text-xs text-gray-500 ml-2">
                              (Ends in {daysUntilEnd} day{daysUntilEnd !== 1 ? 's' : ''})
                            </span>
                          )}
                        </SelectItem>
                      );
                    })}
                </SelectContent>
              </Select>
              {validationErrors.offeringId && (
                <p className="text-sm text-red-500">{validationErrors.offeringId}</p>
              )}
              {getSelectedOffering() && (
                <div className="text-sm text-gray-600 bg-gray-50 p-3 rounded">
                  <strong>Course Details:</strong> {getSelectedOffering()?.course.description || 'No description available'}
                  <br />
                  <strong>Enrollment:</strong> {getSelectedOffering()?.seats} students
                  <br />
                  <strong>Term:</strong> {getSelectedOffering()?.term.name}
                </div>
              )}
            </div>

            {/* TA Requirements - Fixed Values */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
                              <div className="space-y-2">
                  <Label>Number of TAs</Label>
                  <div className="p-3 bg-gray-50 border rounded-md">
                    <span className="text-lg font-semibold text-gray-900">2 TAs</span>
                    <p className="text-xs text-gray-500 mt-1">Minimum allocation per request</p>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label>Total Hours Required</Label>
                  <div className="p-3 bg-gray-50 border rounded-md">
                    <span className="text-lg font-semibold text-gray-900">24 hours</span>
                    <p className="text-xs text-gray-500 mt-1">Minimum allocation per request</p>
                  </div>
                </div>
            </div>

            {/* Required Skills */}
            <div className="space-y-2 w-full">
              <Label>Required Skills *</Label>
              <div className="flex gap-2 w-full">
                <Input
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  placeholder="e.g., Python, Machine Learning, Statistics"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  maxLength={50}
                  className="flex-1"
                />
                <Button type="button" onClick={addSkill} variant="outline" disabled={!currentSkill.trim()}>
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
              {formData.requiredSkills.length > 0 && (
                <div className="flex flex-wrap gap-2 mt-2">
                  {formData.requiredSkills.map((skill, index) => (
                    <Badge key={index} variant="secondary" className="flex items-center gap-1">
                      {skill}
                      <button
                        type="button"
                        onClick={() => removeSkill(skill)}
                        className="ml-1 hover:text-red-500"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </Badge>
                  ))}
                </div>
              )}
              {validationErrors.requiredSkills && (
                <p className="text-sm text-red-500">{validationErrors.requiredSkills}</p>
              )}
              <p className="text-xs text-gray-500">Maximum 10 skills, 50 characters each</p>
              
              {/* Skill Suggestions */}
              <div className="mt-3">
                <p className="text-sm font-medium text-gray-700 mb-2">Suggested Skills:</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    'Python', 'Java', 'JavaScript', 'C++', 'C#', 'SQL', 'R', 'MATLAB',
                    'Machine Learning', 'Data Analysis', 'Statistics', 'Linear Algebra',
                    'Calculus', 'Algorithms', 'Data Structures', 'Web Development',
                    'Database Design', 'Software Engineering', 'Computer Vision',
                    'Natural Language Processing', 'Deep Learning', 'Neural Networks',
                    'Git', 'Docker', 'AWS', 'Linux', 'Networking', 'Cybersecurity'
                  ].map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => {
                        if (!formData.requiredSkills.includes(suggestion) && formData.requiredSkills.length < 10) {
                          setFormData(prev => ({
                            ...prev,
                            requiredSkills: [...prev.requiredSkills, suggestion]
                          }));
                        }
                      }}
                      disabled={formData.requiredSkills.includes(suggestion) || formData.requiredSkills.length >= 10}
                      className={`px-3 py-1 text-xs rounded-full border transition-colors ${
                        formData.requiredSkills.includes(suggestion)
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          : formData.requiredSkills.length >= 10
                          ? 'bg-gray-100 text-gray-400 border-gray-200 cursor-not-allowed'
                          : 'bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100 cursor-pointer'
                      }`}
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                Reset Form
              </Button>
              <Button type="submit" disabled={isSubmitting} className="bg-blue-800 hover:bg-blue-900">
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  'Submit Request'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* Information Alerts */}
      <div className="space-y-4">
        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Important:</strong> TA requests will be reviewed by the department. 
            You will be notified when applications are received or when the request status changes.
          </AlertDescription>
        </Alert>
        
        {courseOfferings.filter(off => {
          if (off.status !== 'open') return false;
          const termEndDate = new Date(off.term.endDate);
          const now = new Date();
          return termEndDate > now;
        }).length === 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>No Available Courses:</strong> You don't have any course offerings that are currently open and have active terms for TA requests. 
              Contact your department administrator if you need to open a course for TA requests.
            </AlertDescription>
          </Alert>
        )}
      </div>

    </div>
  );
};

export default TARequestForm; 