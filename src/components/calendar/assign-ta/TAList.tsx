'use client';

import React, { useMemo } from 'react';
import { Users } from 'lucide-react';
import { TAData, Filters } from './types';
import TACard from './TACard';
import { isTAAvailableForPeriod, AvailabilityBlock } from './utils';

interface TAListProps {
  taList: TAData[];
  filters: Filters;
  selectedTA: string | null;
  loadingTAs: boolean;
  onSelectTA: (taId: string) => void;
  onViewTADetail: (taId: string) => void;
  hasTimeRequirement: boolean;
  sectionMeetings?: { start: Date | string; end: Date | string }[];
  requiredStart?: Date | string | null;
  requiredEnd?: Date | string | null;
}

const TAList: React.FC<TAListProps> = ({
  taList,
  filters,
  selectedTA,
  loadingTAs,
  onSelectTA,
  onViewTADetail,
  hasTimeRequirement,
  sectionMeetings = [],
  requiredStart,
  requiredEnd
}) => {
  // State to store availability blocks for each TA
  const [availabilityMap, setAvailabilityMap] = React.useState<Record<string, AvailabilityBlock[]>>({});
  const [loadingAvail, setLoadingAvail] = React.useState(false);

  // Fetch availability blocks for all TAs when list changes
  React.useEffect(() => {
    let cancelled = false;
    async function fetchAll() {
      setLoadingAvail(true);
      const map: Record<string, AvailabilityBlock[]> = {};
      await Promise.all(
        taList.map(async (ta) => {
          try {
            const res = await fetch(`/api/ta-assigning/availability/${ta.id}`);
            if (res.ok) {
              map[ta.id] = await res.json();
            } else {
              map[ta.id] = [];
            }
          } catch {
            map[ta.id] = [];
          }
        })
      );
      if (!cancelled) setAvailabilityMap(map);
      setLoadingAvail(false);
    }
    if (taList.length > 0) fetchAll();
    return () => { cancelled = true; };
  }, [taList]);

  const filteredTAs = React.useMemo(() => {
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

  if (loadingTAs || loadingAvail) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  console.log('[TAList] sectionMeetings', sectionMeetings);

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
          filteredTAs.map(ta => {
            const blocks = availabilityMap[ta.id] || [];
            const isAvailable = !hasTimeRequirement || isTAAvailableForPeriod(requiredStart, requiredEnd, blocks);
            console.log(`[TAList] TACard for TA ${ta.name} sectionMeetings`, sectionMeetings);
            return (
              <TACard
                key={ta.id}
                ta={ta}
                isSelected={selectedTA === ta.id}
                onSelect={isAvailable ? onSelectTA : () => {}}
                onViewDetails={onViewTADetail}
                isAvailableForPeriod={isAvailable}
                sectionMeetings={sectionMeetings}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default TAList; 