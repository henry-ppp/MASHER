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
  requiredStart?: Date | string | null;
  requiredEnd?: Date | string | null;
  dayOfWeek?: number; // Add day of week for availability checking
  sectionDays?: number[]; // Add all section days for comprehensive availability checking
}

const TAList: React.FC<TAListProps> = ({
  taList,
  filters,
  selectedTA,
  loadingTAs,
  onSelectTA,
  onViewTADetail,
  hasTimeRequirement,
  requiredStart,
  requiredEnd,
  dayOfWeek,
  sectionDays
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
      console.log('🔍 [DEBUG] Fetching availability for TAs:', taList.map(ta => ({ id: ta.id, name: ta.name })));
      
      await Promise.all(
        taList.map(async (ta) => {
          try {
            console.log('🔍 [DEBUG] Fetching availability for TA:', ta.id, ta.name);
            const res = await fetch(`/api/ta-assigning/availability/${ta.id}`);
            console.log('🔍 [DEBUG] API response status:', res.status, 'for TA:', ta.id);
            
            if (res.ok) {
              const availabilityData = await res.json();
              console.log('🔍 [DEBUG] Availability data for TA:', ta.id, ':', availabilityData);
              map[ta.id] = availabilityData;
            } else {
              console.log('❌ [DEBUG] API error for TA:', ta.id, 'Status:', res.status);
              map[ta.id] = [];
            }
          } catch (error) {
            console.log('❌ [DEBUG] Fetch error for TA:', ta.id, error);
            map[ta.id] = [];
          }
        })
      );
      
      console.log('🔍 [DEBUG] Final availability map:', map);
      if (!cancelled) setAvailabilityMap(map);
      setLoadingAvail(false);
    }
    if (taList.length > 0) fetchAll();
    return () => { cancelled = true; };
  }, [taList]);

  const filteredTAs = React.useMemo(() => {
    const filtered = taList.filter(ta => {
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

    // Sort TAs by availability status - available TAs first
    return filtered.sort((a, b) => {
      const aBlocks = availabilityMap[a.id] || [];
      const bBlocks = availabilityMap[b.id] || [];
      
      // Check availability for all section days if provided, otherwise fall back to single day
      const aIsAvailable = !hasTimeRequirement || 
        (aBlocks.length > 0 && (
          sectionDays && sectionDays.length > 0
            ? sectionDays.every(day => isTAAvailableForPeriod(requiredStart, requiredEnd, aBlocks, day))
            : isTAAvailableForPeriod(requiredStart, requiredEnd, aBlocks, dayOfWeek)
        ));
      const bIsAvailable = !hasTimeRequirement || 
        (bBlocks.length > 0 && (
          sectionDays && sectionDays.length > 0
            ? sectionDays.every(day => isTAAvailableForPeriod(requiredStart, requiredEnd, bBlocks, day))
            : isTAAvailableForPeriod(requiredStart, requiredEnd, bBlocks, dayOfWeek)
        ));
      
      // Available TAs come first
      if (aIsAvailable && !bIsAvailable) return -1;
      if (!aIsAvailable && bIsAvailable) return 1;
      
      // If both have same availability status, sort by name
      return a.name.localeCompare(b.name);
    });
  }, [taList, filters, availabilityMap, hasTimeRequirement, requiredStart, requiredEnd, dayOfWeek, sectionDays]);

  // Count available vs unavailable TAs for display
  const availableCount = React.useMemo(() => {
    return filteredTAs.filter(ta => {
      const blocks = availabilityMap[ta.id] || [];
      return !hasTimeRequirement || 
        (blocks.length > 0 && (
          sectionDays && sectionDays.length > 0
            ? sectionDays.every(day => isTAAvailableForPeriod(requiredStart, requiredEnd, blocks, day))
            : isTAAvailableForPeriod(requiredStart, requiredEnd, blocks, dayOfWeek)
        ));
    }).length;
  }, [filteredTAs, availabilityMap, hasTimeRequirement, requiredStart, requiredEnd, dayOfWeek, sectionDays]);

  const unavailableCount = filteredTAs.length - availableCount;

  // Check if all TAs have their availability data loaded
  const allAvailabilityLoaded = filteredTAs.every(ta => availabilityMap[ta.id] !== undefined);
  
  console.log('🔍 [DEBUG] Availability loading state:', {
    loadingTAs,
    loadingAvail,
    allAvailabilityLoaded,
    filteredTAsCount: filteredTAs.length,
    availabilityMapKeys: Object.keys(availabilityMap),
    availabilityMapSizes: Object.fromEntries(
      Object.entries(availabilityMap).map(([taId, blocks]) => [taId, blocks.length])
    )
  });

  if (loadingTAs || loadingAvail || !allAvailabilityLoaded) {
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
          TAs (Available First)
          {filteredTAs.length !== taList.length && (
            <span className="text-xs font-normal text-gray-500 ml-2">
              ({filteredTAs.length} of {taList.length})
            </span>
          )}
          {hasTimeRequirement && filteredTAs.length > 0 && (
            <span className="text-xs font-normal text-gray-500 ml-2">
              • {availableCount} available, {unavailableCount} unavailable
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
            // Only check availability if we have the blocks data loaded
            const isAvailable = !hasTimeRequirement || 
              (blocks.length > 0 && (
                sectionDays && sectionDays.length > 0
                  ? sectionDays.every(day => isTAAvailableForPeriod(requiredStart, requiredEnd, blocks, day))
                  : isTAAvailableForPeriod(requiredStart, requiredEnd, blocks, dayOfWeek)
              ));
            
            console.log('🔍 [DEBUG] TA availability check:', {
              taId: ta.id,
              taName: ta.name,
              hasTimeRequirement,
              requiredStart,
              requiredEnd,
              blocksCount: blocks.length,
              blocks,
              isAvailable,
              hasBlocksData: blocks.length > 0,
              sectionDays,
              dayOfWeek
            });
            
            // Create unique key using TA ID and application ID
            const uniqueKey = ta.applicationId ? `${ta.id}-${ta.applicationId}` : ta.id;
            return (
              <TACard
                key={uniqueKey}
                ta={ta}
                isSelected={selectedTA === ta.id}
                onSelect={isAvailable ? onSelectTA : () => {}}
                onViewDetails={onViewTADetail}
                isAvailableForPeriod={isAvailable}
              />
            );
          })
        )}
      </div>
    </div>
  );
};

export default TAList; 