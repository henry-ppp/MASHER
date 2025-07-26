'use client';

import React from 'react';
import { Users, Plus } from 'lucide-react';
import { Duty, CourseMeeting } from './types';
import DutyCard from './DutyCard';

interface DutiesPanelProps {
  duties: Duty[];
  sectionData: CourseMeeting[];
  onUpdateDuty: (id: string, updates: Partial<Duty>) => void;
  onAddDuty: () => void;
  onRemoveDuty: (id: string) => void;
  onTimeOptionChange: (id: string, useSectionTime: boolean) => void;
}

const DutiesPanel: React.FC<DutiesPanelProps> = ({
  duties,
  sectionData,
  onUpdateDuty,
  onAddDuty,
  onRemoveDuty,
  onTimeOptionChange
}) => {
  const totalHours = duties.reduce((sum, duty) => sum + duty.hoursPerWeek, 0);

  return (
    <div className="w-1/2 p-4 border-r border-gray-200 flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0">
        {/* TA Duties & Hours Section */}
        <div className="flex-1 flex flex-col min-h-0">
          <div className="flex justify-between items-center mb-3 flex-shrink-0">
            <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-4 h-4 text-blue-600" />
              TA Duties & Hours
            </h3>
            <button
              onClick={onAddDuty}
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
            >
              <Plus className="w-3 h-3" />
              Add Duty
            </button>
          </div>
          <div className="flex-1 overflow-y-auto min-h-0 space-y-3">
            {duties.map((duty, index) => (
              <DutyCard
                key={duty.id}
                duty={duty}
                index={index}
                onUpdate={onUpdateDuty}
                onRemove={onRemoveDuty}
                onTimeOptionChange={onTimeOptionChange}
                canRemove={duties.length > 1}
              />
            ))}
          </div>
          {/* Summary */}
          <div className="flex-shrink-0 mt-4 p-3 bg-blue-50 rounded-lg border border-blue-200">
            <div className="flex justify-between items-center">
              <span className="text-xs font-medium text-blue-900">Total Hours Required:</span>
              <span className="text-base font-bold text-blue-900">{totalHours} hours/week</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DutiesPanel; 