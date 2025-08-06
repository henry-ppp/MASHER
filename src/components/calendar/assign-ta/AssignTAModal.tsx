'use client';

import React, { useState } from 'react';
import { AssignTAModalProps } from './types';
import { useAssignTA } from './hooks/useAssignTA';
import ModalHeader from './ModalHeader';
import DutiesPanel from './DutiesPanel';
import TASelectionPanel from './TASelectionPanel';
import ModalFooter from './ModalFooter';
import TADetailsContent from './TADetailsModal';
import { X, ArrowLeft, CheckCircle } from 'lucide-react';
import AssignedTAsPanel from './AssignedTAsPanel';
import { AssignedTA } from './types';
import { useToast } from '@/components/ui/use-toast';

const AssignTAModal: React.FC<AssignTAModalProps> = ({ 
  sectionMeetings, 
  onClose, 
  onViewTADetail, 
  onAssign,
  isOpen 
}) => {
  const [modalMode, setModalMode] = useState<'assign' | 'details' | 'success'>('assign');
  const [selectedTAForDetails, setSelectedTAForDetails] = useState<string | null>(null);
  const [assignedTAs, setAssignedTAs] = React.useState<AssignedTA[]>([]);
  const [isAssigning, setIsAssigning] = React.useState(false);
  const [assignError, setAssignError] = React.useState<string | null>(null);
  const [loadingAssignedTAs, setLoadingAssignedTAs] = React.useState(false);
  const [courseId, setCourseId] = React.useState<string | undefined>(undefined);
  const [courseIdLoading, setCourseIdLoading] = React.useState(false);
  const [assignmentResult, setAssignmentResult] = React.useState<any>(null);
  const { toast } = useToast();

  // Fetch courseId from offeringId when modal opens
  React.useEffect(() => {
    if (isOpen && sectionMeetings[0]?.offeringId) {
      setCourseIdLoading(true);
      // console.log('🔍 Fetching courseId for offeringId:', sectionMeetings[0].offeringId);
      // console.log('🔍 sectionMeetings:', sectionMeetings);
      
      // Fetch courseId from the offering
      fetch(`/api/calendar/offerings/${sectionMeetings[0].offeringId}`)
        .then(res => {
          // console.log('🔍 API response status:', res.status);
          return res.json();
        })
        .then(data => {
          // console.log('🔍 API response data:', data);
          if (data.courseId) {
            setCourseId(data.courseId);
            // console.log('✅ Set courseId to:', data.courseId);
          } else {
            // console.log('❌ No courseId in response');
            // Fallback: try to extract courseId from the offeringId itself
            const offeringId = sectionMeetings[0].offeringId;
            setCourseId(offeringId);
            // console.log('🔄 Using offeringId as fallback courseId:', offeringId);
          }
          setCourseIdLoading(false);
        })
        .catch((error) => {
          console.error('❌ Error fetching courseId:', error);
          // If API call fails, try to extract from offeringId as fallback
          const offeringId = sectionMeetings[0].offeringId;
          if (offeringId) {
            // This is a fallback - in a real implementation, you'd want to get the actual courseId
            setCourseId(offeringId);
            // console.log('🔄 Using offeringId as fallback courseId:', offeringId);
          }
          setCourseIdLoading(false);
        });
    } else {
      // console.log('❌ No offeringId found in sectionMeetings:', sectionMeetings);
      // Set a default courseId if none is available
      setCourseId('default-course-id');
      setCourseIdLoading(false);
    }
  }, [isOpen, sectionMeetings]);

  // Fetch assigned TAs when modal opens
  React.useEffect(() => {
    if (isOpen && sectionMeetings[0]?.offeringId) {
      setLoadingAssignedTAs(true);
      fetch(`/api/calendar/tas?offeringId=${sectionMeetings[0].offeringId}`)
        .then(res => res.json())
        .then(data => {
          if (Array.isArray(data)) {
            setAssignedTAs(
              data.map(ta => ({
                id: ta.id,
                name: ta.name,
                email: ta.email,
                assignedHours: ta.assignedHours ?? 0,
                dutyName: ta.dutyName || undefined,
                offeringId: sectionMeetings[0].offeringId, // Add offeringId for unassign functionality
              }))
            );
          } else {
            setAssignedTAs([]);
          }
          setLoadingAssignedTAs(false);
        })
        .catch(() => {
          setAssignedTAs([]);
          setLoadingAssignedTAs(false);
        });
    }
  }, [isOpen, sectionMeetings]);

  // Handle unassigning a TA
  const handleUnassignTA = (taId: string) => {
    // Remove the TA from the local state
    setAssignedTAs(prev => prev.filter(ta => ta.id !== taId));
  };

  const {
    duties,
    filters,
    taList,
    selectedTA,
    loadingTAs,
    sectionData,
    loadingSectionData,
    totalHours,
    updateDuty,
    addDuty,
    removeDuty,
    handleTimeOptionChange,
    handleFiltersChange,
    handleSelectTA,
    createAssignments,
  } = useAssignTA(sectionMeetings, isOpen);

  // Use sectionData for display instead of sectionMeetings
  const currentSectionData = sectionData.length > 0 ? sectionData : sectionMeetings;
  
  // Get all unique days of week from all section meetings for availability checking
  const sectionDays = [...new Set(currentSectionData.map(section => section.dayOfWeek).filter(day => day !== undefined))];
  
  // For backward compatibility, also pass the first section's day
  const dayOfWeek = currentSectionData[0]?.dayOfWeek;

  const handleConfirm = async () => {
    if (!selectedTA) return;
    
    setIsAssigning(true);
    setAssignError(null);
    
    try {
      const assignments = createAssignments();
      const offeringId = sectionMeetings[0]?.offeringId;
      
      if (!offeringId) {
        throw new Error('No offering ID found');
      }

      const token = localStorage.getItem('token');
      if (!token) {
        throw new Error('Authentication required');
      }

      const response = await fetch('/api/ta-assigning/assign', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          taId: selectedTA,
          offeringId: offeringId,
          assignments: assignments,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to assign TA');
      }

      const result = await response.json();
      
      // Store assignment result for success display
      setAssignmentResult({
        taName: selectedTAData?.name || 'Unknown TA',
        taEmail: selectedTAData?.email || '',
        totalHours: totalHours,
        duties: duties,
        assignments: assignments
      });
      
      // Call the parent's onAssign callback
      onAssign(assignments);
      
      // Show success toast
      toast({
        title: "TA Assignment Successful",
        description: `${selectedTAData?.name || 'TA'} has been successfully assigned with ${totalHours} hours per week.`,
        variant: "default",
        className: "border-green-200 bg-green-50 text-green-800",
      });
      
      // Switch to success mode
      setModalMode('success');
      
    } catch (error: any) {
      console.error('Error assigning TA:', error);
      setAssignError(error.message || 'Failed to assign TA');
      
      // Show error toast
      toast({
        title: "Assignment Failed",
        description: error.message || 'Failed to assign TA. Please try again.',
        variant: "destructive",
        className: "border-red-200 bg-red-50 text-red-800",
      });
    } finally {
      setIsAssigning(false);
    }
  };

  const handleViewTADetails = (taId: string) => {
    setSelectedTAForDetails(taId);
    setModalMode('details');
  };

  const handleBackToAssign = () => {
    setModalMode('assign');
    setSelectedTAForDetails(null);
  };

  const handleCloseSuccess = () => {
    setModalMode('assign');
    setAssignmentResult(null);
    onClose();
  };

  if (!isOpen) return null;

  const selectedTAData = taList.find(ta => ta.id === selectedTA) || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm xl:pl-64"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-11/12 max-w-5xl h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
        data-modal-content="true"
      >
        {modalMode === 'assign' ? (
          <>
            {/* Header */}
            <ModalHeader
              currentSectionData={currentSectionData}
              loadingSectionData={loadingSectionData}
              onClose={onClose}
            />

            <div className="flex-1 overflow-hidden flex min-h-0">
              {/* Left Side - Combined scrollable container */}
              <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
                {/* Step 1: Duties Panel */}
                <div className="flex-shrink-0 border-b border-gray-200">
                  <DutiesPanel
                    duties={duties}
                    sectionData={sectionData}
                    onUpdateDuty={updateDuty}
                    onAddDuty={addDuty}
                    onRemoveDuty={removeDuty}
                    onTimeOptionChange={handleTimeOptionChange}
                  />
                </div>
                
                {/* Step 2: TA Selection Panel */}
                <div className="flex-1 min-h-0">
                  <TASelectionPanel
                    taList={taList}
                    filters={filters}
                    selectedTA={selectedTA}
                    loadingTAs={loadingTAs}
                    totalHours={totalHours}
                    onSelectTA={handleSelectTA}
                    onViewTADetail={handleViewTADetails}
                    onFiltersChange={handleFiltersChange}
                    duties={duties}
                    dayOfWeek={dayOfWeek}
                    sectionDays={sectionDays}
                    sectionMeetings={sectionMeetings}
                  />
                </div>
              </div>
              
              {/* Right Side - Assigned TAs */}
              <div className="w-64 border-l border-gray-200">
                <AssignedTAsPanel 
                  assignedTAs={assignedTAs} 
                  loading={loadingAssignedTAs} 
                  onUnassign={handleUnassignTA}
                  courseId={courseId}
                  courseIdLoading={courseIdLoading}
                />
              </div>
            </div>

            {/* Footer */}
            <ModalFooter
              selectedTA={selectedTA}
              selectedTAData={selectedTAData}
              totalHours={totalHours}
              onClose={onClose}
              onConfirm={handleConfirm}
              isAssigning={isAssigning}
              assignError={assignError}
            />
          </>
        ) : modalMode === 'success' ? (
          // Success Mode
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">Assignment Complete</h2>
              <button
                onClick={handleCloseSuccess}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <div className="max-w-2xl mx-auto">
                <div className="text-center mb-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="w-8 h-8 text-green-600" />
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">TA Assignment Successful!</h3>
                  <p className="text-gray-600">The teaching assistant has been successfully assigned to your course.</p>
                </div>

                <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
                  <h4 className="font-semibold text-green-900 mb-4">Assignment Summary</h4>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-gray-700">TA Name:</span>
                      <span className="font-medium">{assignmentResult?.taName}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Email:</span>
                      <span className="font-medium">{assignmentResult?.taEmail}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Total Hours:</span>
                      <span className="font-medium">{assignmentResult?.totalHours} hours/week</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-700">Duties Assigned:</span>
                      <span className="font-medium">{assignmentResult?.duties?.length || 0} duty(s)</span>
                    </div>
                  </div>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-semibold text-blue-900 mb-2">Next Steps</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• The TA will be notified of their assignment</li>
                    <li>• You can view assigned TAs in the course dashboard</li>
                    <li>• Contact the TA directly if you need to discuss specific requirements</li>
                  </ul>
                </div>

                <div className="mt-8 text-center">
                  <button
                    onClick={handleCloseSuccess}
                    className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        ) : (
          // Details Mode
          <div className="flex flex-col h-full">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <button
                onClick={handleBackToAssign}
                className="flex items-center gap-2 text-blue-600 hover:text-blue-800 text-sm font-medium px-2 py-1 rounded-lg hover:bg-blue-50 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back
              </button>
              <h2 className="text-xl font-bold text-gray-900 flex-1 text-center">TA Application Details</h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">
              <TADetailsContent taId={selectedTAForDetails} />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AssignTAModal; 