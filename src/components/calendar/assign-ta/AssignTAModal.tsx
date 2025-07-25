'use client';

import React from 'react';
import { AssignTAModalProps } from './types';
import { useAssignTA } from './hooks/useAssignTA';
import ModalHeader from './ModalHeader';
import DutiesPanel from './DutiesPanel';
import TASelectionPanel from './TASelectionPanel';
import ModalFooter from './ModalFooter';

const AssignTAModal: React.FC<AssignTAModalProps> = ({ 
  sectionMeetings, 
  onClose, 
  onViewTADetail, 
  onAssign,
  isOpen 
}) => {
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

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl shadow-2xl w-11/12 max-w-5xl h-[85vh] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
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
            onViewTADetail={onViewTADetail}
            onFiltersChange={handleFiltersChange}
          />
        </div>

        {/* Footer */}
        <ModalFooter
          selectedTA={selectedTA}
          onClose={onClose}
          onConfirm={handleConfirm}
        />
      </div>
    </div>
  );
};

export default AssignTAModal; 