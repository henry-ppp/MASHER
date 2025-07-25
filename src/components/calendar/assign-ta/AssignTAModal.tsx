'use client';

import React, { useState, useEffect } from 'react';
import { AssignTAModalProps } from './types';
import { useAssignTA } from './hooks/useAssignTA';
import ModalHeader from './ModalHeader';
import DutiesPanel from './DutiesPanel';
import TASelectionPanel from './TASelectionPanel';
import ModalFooter from './ModalFooter';
import TADetailsContent from './TADetailsModal';
import { X, ArrowLeft } from 'lucide-react';

const AssignTAModal: React.FC<AssignTAModalProps> = ({ 
  sectionMeetings, 
  onClose, 
  onViewTADetail, 
  onAssign,
  isOpen 
}) => {
  const [modalMode, setModalMode] = useState<'assign' | 'details'>('assign');
  const [selectedTAForDetails, setSelectedTAForDetails] = useState<string | null>(null);
  const [sectionMeetingTimes, setSectionMeetingTimes] = useState<any[]>([]);
  const [loadingSectionMeetings, setLoadingSectionMeetings] = useState(false);
  const [sectionMeetingsError, setSectionMeetingsError] = useState<string | null>(null);

  // Fetch section meeting times from API on mount
  useEffect(() => {
    async function fetchSectionMeetings() {
      if (!sectionMeetings || sectionMeetings.length === 0) return;
      const courseId = sectionMeetings[0]?.courseId || sectionMeetings[0]?.offeringId || sectionMeetings[0]?.id;
      if (!courseId) return;
      setLoadingSectionMeetings(true);
      setSectionMeetingsError(null);
      try {
        const res = await fetch(`/api/calendar/meetings?courseId=${courseId}`);
        const data = await res.json();
        if (data.meetings) {
          setSectionMeetingTimes(data.meetings);
        } else {
          setSectionMeetingTimes([]);
        }
      } catch (err) {
        setSectionMeetingsError('Failed to load section meeting times');
        setSectionMeetingTimes([]);
      } finally {
        setLoadingSectionMeetings(false);
      }
    }
    fetchSectionMeetings();
  }, [sectionMeetings]);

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

  const handleConfirm = () => {
    if (!selectedTA) return;
    
    const assignments = createAssignments();
    onAssign(assignments);
    onClose();
  };

  const handleViewTADetails = (taId: string) => {
    setSelectedTAForDetails(taId);
    setModalMode('details');
  };

  const handleBackToAssign = () => {
    setModalMode('assign');
    setSelectedTAForDetails(null);
  };

  if (!isOpen) return null;

  const selectedTAData = taList.find(ta => ta.id === selectedTA) || null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-11/12 max-w-5xl h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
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
              {/* Left Panel - Duties */}
              <DutiesPanel
                duties={duties}
                sectionData={sectionData}
                onUpdateDuty={updateDuty}
                onAddDuty={addDuty}
                onRemoveDuty={removeDuty}
                onTimeOptionChange={handleTimeOptionChange}
              />

              {/* Right Panel - TA Selection */}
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
                sectionMeetings={sectionMeetingTimes}
              />
            </div>

            {/* Footer */}
            <ModalFooter
              selectedTA={selectedTA}
              selectedTAData={selectedTAData}
              totalHours={totalHours}
              onClose={onClose}
              onConfirm={handleConfirm}
            />
          </>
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