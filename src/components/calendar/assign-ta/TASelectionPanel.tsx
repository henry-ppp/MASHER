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
        {/* Moved to ModalFooter */}
      </div>
    </div>
  );
};

export default TASelectionPanel; 