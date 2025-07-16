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
  CheckCircle, 
  Clock, 
  Edit, 
  Trash2,
  Eye,
  Calendar,
  Users,
  BookOpen,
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
  const [existingRequests, setExistingRequests] = useState<TARequest[]>([]);
  const [currentSkill, setCurrentSkill] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [selectedRequest, setSelectedRequest] = useState<TARequest | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showRequestDetails, setShowRequestDetails] = useState<string | null>(null);

  const [formData, setFormData] = useState<TARequestFormData>({
    offeringId: '',
    numberOfTAs: 1,
    totalHours: 10,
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

      // Load existing TA requests
      const requestsResponse = await fetch('/api/instructor/ta-requests', {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      });

      if (requestsResponse.ok) {
        const requests = await requestsResponse.json();
        setExistingRequests(requests);
      } else {
        const error = await requestsResponse.json();
        toast({
          title: 'Error Loading Requests',
          description: error.error || 'Failed to load existing requests',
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

    // Check for duplicate active requests (only when creating new requests)
    if (!isEditing) {
      const existingRequest = existingRequests.find(
        req => req.offeringId === formData.offeringId && 
               !req.isDeleted && 
               req.status !== 'cancelled'
      );
      if (existingRequest) {
        errors.offeringId = 'You already have an active TA request for this course offering';
      }
    }

    // Validate course offering is still open for requests
    const selectedOffering = courseOfferings.find(off => off.id === formData.offeringId);
    if (selectedOffering && selectedOffering.status !== 'open') {
      errors.offeringId = `This course offering is ${selectedOffering.status} and not accepting TA requests`;
    }

    // Validate term dates
    if (selectedOffering) {
      const termEndDate = new Date(selectedOffering.term.endDate);
      const now = new Date();
      if (termEndDate < now) {
        errors.offeringId = 'This course offering has already ended';
      }
    }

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
      
      // If editing, use PATCH; otherwise use POST
      const method = isEditing ? 'PATCH' : 'POST';
      const url = isEditing 
        ? `/api/instructor/ta-requests/${selectedRequest?.id}` 
        : '/api/instructor/ta-requests';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const result = await response.json();
        
        if (isEditing) {
          // Update existing request in the list
          setExistingRequests(prev => 
            prev.map(req => req.id === selectedRequest?.id ? result : req)
          );
        } else {
          // Add new request to the list
          setExistingRequests(prev => [result, ...prev]);
        }
        
        // Reset form
        resetForm();
        setIsEditing(false);
        setSelectedRequest(null);

        // Notify parent component of changes
        onRequestsChange?.();

        toast({
          title: 'Success',
          description: isEditing ? 'TA request updated successfully!' : 'TA request submitted successfully!',
        });
      } else {
        const error = await response.json();
        toast({
          title: isEditing ? 'Update Error' : 'Submission Error',
          description: error.error || (isEditing ? 'Failed to update TA request' : 'Failed to submit TA request'),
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

  const handleUpdateRequest = async (requestId: string, newStatus: TARequest['status']) => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/instructor/ta-requests/${requestId}`, {
        method: 'PATCH',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updatedRequest = await response.json();
        setExistingRequests(prev => 
          prev.map(req => req.id === requestId ? updatedRequest : req)
        );
        
        // Notify parent component of changes
        onRequestsChange?.();
        
        toast({
          title: 'Success',
          description: `Request status updated to ${newStatus.replace('_', ' ')}`,
        });
      } else {
        const error = await response.json();
        toast({
          title: 'Update Error',
          description: error.error || 'Failed to update request status',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error updating request:', error);
      toast({
        title: 'Network Error',
        description: 'Failed to update request. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const handleDeleteRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to delete this TA request? This action cannot be undone.')) {
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/instructor/ta-requests/${requestId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (response.ok) {
        setExistingRequests(prev => prev.filter(req => req.id !== requestId));
        
        // Notify parent component of changes
        onRequestsChange?.();
        
        toast({
          title: 'Success',
          description: 'TA request deleted successfully',
        });
      } else {
        const error = await response.json();
        toast({
          title: 'Delete Error',
          description: error.error || 'Failed to delete request',
          variant: 'destructive',
        });
      }
    } catch (error) {
      console.error('Error deleting request:', error);
      toast({
        title: 'Network Error',
        description: 'Failed to delete request. Please try again.',
        variant: 'destructive',
      });
    }
  };

  const resetForm = () => {
    setFormData({
      offeringId: '',
      numberOfTAs: 1,
      totalHours: 10,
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

  const getStatusBadge = (status: TARequest['status']) => {
    const statusConfig = {
      draft: { color: 'bg-gray-100 text-gray-800', icon: Clock, label: 'DRAFT' },
      submitted: { color: 'bg-blue-100 text-blue-800', icon: AlertCircle, label: 'SUBMITTED' },
      partially_filled: { color: 'bg-yellow-100 text-yellow-800', icon: AlertCircle, label: 'PARTIALLY FILLED' },
      filled: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'FILLED' },
      cancelled: { color: 'bg-red-100 text-red-800', icon: X, label: 'CANCELLED' },
    };

    const config = statusConfig[status] || statusConfig.draft;
    const Icon = config.icon;

    return (
      <Badge className={config.color}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getSelectedOffering = () => {
    return courseOfferings.find(off => off.id === formData.offeringId);
  };

  const canEditRequest = (request: TARequest) => {
    return request.status === 'draft' || request.status === 'submitted';
  };

  const canCancelRequest = (request: TARequest) => {
    return request.status === 'draft' || request.status === 'submitted';
  };

  const getRequestActions = (request: TARequest) => {
    const actions = [];

    if (canEditRequest(request)) {
      actions.push(
        <Button
          key="edit"
          size="sm"
          variant="outline"
          onClick={() => {
            setSelectedRequest(request);
            setFormData({
              offeringId: request.offeringId,
              numberOfTAs: request.numberOfTAs,
              totalHours: request.totalHours,
              requiredSkills: request.requiredSkills || [],
            });
            setIsEditing(true);
          }}
        >
          <Edit className="w-3 h-3 mr-1" />
          Edit
        </Button>
      );
    }

    if (canCancelRequest(request)) {
      actions.push(
        <Button
          key="cancel"
          size="sm"
          variant="outline"
          onClick={() => handleUpdateRequest(request.id, 'cancelled')}
        >
          <X className="w-3 h-3 mr-1" />
          Cancel
        </Button>
      );
    }

    if (request.status === 'draft') {
      actions.push(
        <Button
          key="submit"
          size="sm"
          onClick={() => handleUpdateRequest(request.id, 'submitted')}
        >
          Submit
        </Button>
      );
    }

    actions.push(
      <Button
        key="delete"
        size="sm"
        variant="destructive"
        onClick={() => handleDeleteRequest(request.id)}
      >
        <Trash2 className="w-3 h-3 mr-1" />
        Delete
      </Button>
    );

    return actions;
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
    <div className="max-w-6xl mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">TA Request Management</h1>
        <p className="text-gray-600 mt-2">
          Manage Teaching Assistant requests for your courses
        </p>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <BookOpen className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Active Courses</p>
                <p className="text-2xl font-bold text-gray-900">
                  {courseOfferings.filter(off => off.status === 'open').length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <Clock className="h-8 w-8 text-yellow-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Draft Requests</p>
                <p className="text-2xl font-bold text-gray-900">
                  {existingRequests.filter(req => req.status === 'draft' && !req.isDeleted).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <AlertCircle className="h-8 w-8 text-blue-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                <p className="text-2xl font-bold text-gray-900">
                  {existingRequests.filter(req => req.status === 'submitted' && !req.isDeleted).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-3">
                <p className="text-sm font-medium text-gray-600">Filled Requests</p>
                <p className="text-2xl font-bold text-gray-900">
                  {existingRequests.filter(req => req.status === 'filled' && !req.isDeleted).length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Existing Requests Overview */}
      {existingRequests.filter(req => !req.isDeleted).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Your TA Requests</CardTitle>
            <CardDescription>
              Track the status of your current TA requests
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {existingRequests
                .filter(req => !req.isDeleted)
                .map((request) => {
                  const offering = courseOfferings.find(off => off.id === request.offeringId);
                  return (
                    <div key={request.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex-1">
                          <div className="font-medium text-lg">
                            {offering ? `${offering.course.subject} ${offering.course.number} - ${offering.course.title}` : 'Unknown Course'}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center gap-4 mt-1">
                            <span className="flex items-center">
                              <Calendar className="w-4 h-4 mr-1" />
                              {offering?.term.code}
                            </span>
                            <span className="flex items-center">
                              <Users className="w-4 h-4 mr-1" />
                              {request.numberOfTAs} TA(s) • {request.totalHours} hours
                            </span>
                            <span className="text-gray-500">
                              {new Date(request.requestedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        <div className="flex items-center space-x-2">
                          {getStatusBadge(request.status)}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setShowRequestDetails(showRequestDetails === request.id ? null : request.id)}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {showRequestDetails === request.id && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                            <div>
                              <strong>Required Skills:</strong>
                              <div className="flex flex-wrap gap-1 mt-1">
                                {request.requiredSkills?.map((skill, index) => (
                                  <Badge key={index} variant="secondary">{skill}</Badge>
                                )) || <span className="text-gray-500">None specified</span>}
                              </div>
                            </div>
                            <div>
                              <strong>Last Updated:</strong> {new Date(request.updatedAt).toLocaleString()}
                            </div>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t">
                        <div className="flex space-x-2">
                          {getRequestActions(request)}
                        </div>
                      </div>
                    </div>
                  );
                })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* TA Request Form */}
      <Card>
        <CardHeader>
          <CardTitle>
            {isEditing ? 'Edit TA Request' : 'New TA Request'}
          </CardTitle>
          <CardDescription>
            {isEditing 
              ? 'Update your TA request details below'
              : 'Fill out the form below to request Teaching Assistants for your course'
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Course Offering Selection */}
            <div className="space-y-2">
              <Label htmlFor="offeringId">Course Offering *</Label>
              <Select
                value={formData.offeringId}
                onValueChange={(value) => setFormData(prev => ({ ...prev, offeringId: value }))}
                disabled={isEditing}
              >
                <SelectTrigger className={validationErrors.offeringId ? 'border-red-500' : ''}>
                  <SelectValue placeholder="Select a course offering" />
                </SelectTrigger>
                <SelectContent>
                  {courseOfferings
                    .filter(offering => offering.status === 'open')
                    .map((offering) => (
                      <SelectItem key={offering.id} value={offering.id}>
                        {offering.course.subject} {offering.course.number} - {offering.course.title} ({offering.section}) - {offering.term.code}
                      </SelectItem>
                    ))}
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
                  <strong>Term:</strong> {getSelectedOffering()?.term.name} ({getSelectedOffering()?.term.startDate} - {getSelectedOffering()?.term.endDate})
                </div>
              )}
            </div>

            {/* TA Requirements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="numberOfTAs">Number of TAs Needed *</Label>
                <Input
                  id="numberOfTAs"
                  type="number"
                  min="1"
                  max="10"
                  value={formData.numberOfTAs}
                  onChange={(e) => setFormData(prev => ({ ...prev, numberOfTAs: parseInt(e.target.value) || 1 }))}
                  className={validationErrors.numberOfTAs ? 'border-red-500' : ''}
                />
                {validationErrors.numberOfTAs && (
                  <p className="text-sm text-red-500">{validationErrors.numberOfTAs}</p>
                )}
                <p className="text-xs text-gray-500">Maximum 10 TAs per request</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="totalHours">Total Hours Required *</Label>
                <Input
                  id="totalHours"
                  type="number"
                  min="1"
                  max="200"
                  value={formData.totalHours}
                  onChange={(e) => setFormData(prev => ({ ...prev, totalHours: parseInt(e.target.value) || 10 }))}
                  className={validationErrors.totalHours ? 'border-red-500' : ''}
                />
                {validationErrors.totalHours && (
                  <p className="text-sm text-red-500">{validationErrors.totalHours}</p>
                )}
                <p className="text-xs text-gray-500">Maximum 200 hours per request</p>
              </div>
            </div>

            {/* Required Skills */}
            <div className="space-y-2">
              <Label>Required Skills *</Label>
              <div className="flex gap-2">
                <Input
                  value={currentSkill}
                  onChange={(e) => setCurrentSkill(e.target.value)}
                  placeholder="e.g., Python, Machine Learning, Statistics"
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  maxLength={50}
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
            </div>

            {/* Submit Buttons */}
            <div className="flex justify-end space-x-4">
              {isEditing && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsEditing(false);
                    setSelectedRequest(null);
                    resetForm();
                  }}
                >
                  Cancel Edit
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                onClick={resetForm}
                disabled={isSubmitting}
              >
                Reset Form
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    {isEditing ? 'Updating...' : 'Submitting...'}
                  </>
                ) : (
                  isEditing ? 'Update Request' : 'Submit Request'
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
        
        {courseOfferings.filter(off => off.status === 'open').length === 0 && (
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              <strong>No Open Courses:</strong> You don't have any course offerings that are currently open for TA requests. 
              Contact your department administrator if you need to open a course for TA requests.
            </AlertDescription>
          </Alert>
        )}
      </div>
    </div>
  );
};

export default TARequestForm; 