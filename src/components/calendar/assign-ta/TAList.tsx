'use client';

import React, { useMemo } from 'react';
import { Users } from 'lucide-react';
import { TAData, Filters } from './types';
import TACard from './TACard';

interface TAListProps {
  taList: TAData[];
  filters: Filters;
  selectedTA: string | null;
  loadingTAs: boolean;
  onSelectTA: (taId: string) => void;
  onViewTADetail: (taId: string) => void;
}

const TAList: React.FC<TAListProps> = ({
  taList,
  filters,
  selectedTA,
  loadingTAs,
  onSelectTA,
  onViewTADetail
}) => {
  const filteredTAs = useMemo(() => {
    return taList.filter(ta => {
      // Filter by available hours
      if (filters.minHours > 0 && ta.availableHours < filters.minHours) return false;
      if (filters.maxHours < 40 && ta.availableHours > filters.maxHours) return false;
      
      // Filter by qualification
      if (filters.qualification && ta.qualification !== filters.qualification) return false;
      
      // Filter by search term (name or email)
      const searchTerm = filters.search.toLowerCase();
      if (searchTerm && 
          !ta.name.toLowerCase().includes(searchTerm) && 
          !ta.email.toLowerCase().includes(searchTerm)) {
        return false;
      }
      
      return true;
    });
  }, [taList, filters]);

  if (loadingTAs) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <h3 className="text-base font-semibold text-gray-900 flex items-center gap-2">
          <Users className="w-4 h-4 text-green-600" />
          Available TAs
          {filteredTAs.length !== taList.length && (
            <span className="text-xs font-normal text-gray-500 ml-2">
              ({filteredTAs.length} of {taList.length})
            </span>
          )}
        </h3>
      </div>

      <div className="space-y-2 max-h-60">
        {filteredTAs.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Users className="w-8 h-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm font-medium">No TAs match the current filters</p>
            <p className="text-xs">Try adjusting your search criteria</p>
          </div>
        ) : (
          filteredTAs.map(ta => (
            <TACard
              key={ta.id}
              ta={ta}
              isSelected={selectedTA === ta.id}
              onSelect={onSelectTA}
              onViewDetails={onViewTADetail}
            />
          ))
        )}
      </div>
    </div>
  );
};

export default TAList; 