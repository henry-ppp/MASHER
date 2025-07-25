'use client';

import React from 'react';
import { CheckCircle } from 'lucide-react';
import { TAData, Filters } from './types';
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
}

const TASelectionPanel: React.FC<TASelectionPanelProps> = ({
  taList,
  filters,
  selectedTA,
  loadingTAs,
  totalHours,
  onSelectTA,
  onViewTADetail,
  onFiltersChange
}) => {
  const selectedTAData = taList.find(ta => ta.id === selectedTA);

  return (
    <div className="w-1/2 p-4 flex flex-col h-full">
      <div className="flex-1 flex flex-col min-h-0 overflow-y-auto">
        {/* Filters */}
        <div className="flex-shrink-0">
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
          />
        </div>

        {/* Selection Summary */}
        {selectedTAData && (
          <div className="flex-shrink-0 mt-4 p-3 bg-green-50 rounded-lg border border-green-200">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <h4 className="font-semibold text-green-900 text-sm">Selected TA</h4>
            </div>
            <div className="text-xs text-green-800">
              <p className="font-medium">{selectedTAData.name}</p>
              <p className="text-green-700">{selectedTAData.email}</p>
              <div className="flex items-center gap-3 mt-1">
                <span>Available: {selectedTAData.availableHours}h</span>
                <span>Required: {totalHours}h</span>
                <span className={`font-medium ${selectedTAData.availableHours >= totalHours ? 'text-green-600' : 'text-red-600'}`}>
                  {selectedTAData.availableHours >= totalHours ? '✓ Sufficient hours' : '⚠ Insufficient hours'}
                </span>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default TASelectionPanel; 