'use client';

import React from 'react';
import { CheckCircle } from 'lucide-react';
import { TAData, Filters, Duty } from './types';
import TAFilters from './TAFilters';
import TAList from './TAList';

interface TASelectionPanelProps {
  taList: TAData[];
  filters: Filters;
  selectedTA: string | null;
  loadingTAs: boolean;
  totalHours: number;
  onSelectTA: (taId: string) => void;
  onViewTADetail: (taId: string) => void;
  onFiltersChange: (updates: Partial<Filters>) => void;
  duties: Duty[]; // <-- add duties prop
  dayOfWeek?: number; // Add day of week for availability checking
  sectionDays?: number[]; // Add all section days for comprehensive availability checking
  sectionMeetings?: any[]; // Add section meetings prop
}

const TASelectionPanel: React.FC<TASelectionPanelProps> = ({
  taList,
  filters,
  selectedTA,
  loadingTAs,
  totalHours,
  onSelectTA,
  onViewTADetail,
  onFiltersChange,
  duties,
  dayOfWeek,
  sectionDays,
  sectionMeetings = []
}) => {
  // Determine if any duty has a time requirement
  const hasTimeRequirement = duties.some(duty => duty.useSectionTime);
  
  // Use the first duty with a time requirement for requiredStart/End
  const timeDuty = duties.find(duty => duty.useSectionTime);
  
  // Convert meeting times to proper format for availability checking
  let requiredStart: Date | string | null = null;
  let requiredEnd: Date | string | null = null;
  
  if (timeDuty && timeDuty.meetingStart && timeDuty.meetingEnd) {
    // Convert to proper format - if they're Date objects, convert to time strings
    if (timeDuty.meetingStart instanceof Date) {
      requiredStart = timeDuty.meetingStart.toTimeString().split(' ')[0]; // "HH:MM:SS"
    } else {
      requiredStart = timeDuty.meetingStart;
    }
    
    if (timeDuty.meetingEnd instanceof Date) {
      requiredEnd = timeDuty.meetingEnd.toTimeString().split(' ')[0]; // "HH:MM:SS"
    } else {
      requiredEnd = timeDuty.meetingEnd;
    }
  }

  const selectedTAData = taList.find(ta => ta.id === selectedTA);

  return (
    <div className="w-full p-4 flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header - Sticky */}
        <div className="flex-shrink-0 mb-4 bg-white sticky top-0 z-10 pb-2 border-b border-gray-100">
          <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
            <CheckCircle className="w-4 h-4 text-green-600" />
            Step 2: Select TA & Review Assignment
          </h3>
        </div>
        
        {/* Filters */}
        <div className="flex-shrink-0 mb-4">
          <TAFilters
            filters={filters}
            onFiltersChange={onFiltersChange}
            totalHours={totalHours}
          />
        </div>

        {/* TA List */}
        <div className="flex-1 min-h-0">
          <TAList
            taList={taList}
            filters={filters}
            selectedTA={selectedTA}
            loadingTAs={loadingTAs}
            onSelectTA={onSelectTA}
            onViewTADetail={onViewTADetail}
            hasTimeRequirement={hasTimeRequirement}
            requiredStart={requiredStart}
            requiredEnd={requiredEnd}
            dayOfWeek={dayOfWeek}
            sectionDays={sectionDays}
            sectionMeetings={sectionMeetings}
          />
        </div>

        {/* Selection Summary */}
        {/* Moved to ModalFooter */}
      </div>
    </div>
  );
};

export default TASelectionPanel; 