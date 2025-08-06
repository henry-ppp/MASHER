'use client';

import React, { useState, useRef } from 'react';
import { CheckCircle, Calendar } from 'lucide-react';
import { TAData } from './types';
import AvailabilityCalendar from './AvailabilityCalendar';
import { useToast } from '@/components/ui/use-toast';

interface TACardProps {
  ta: TAData;
  isSelected: boolean;
  onSelect: (taId: string) => void;
  onViewDetails: (taId: string) => void;
  isAvailableForPeriod?: boolean;
  requiredStart?: Date | string | null;
  requiredEnd?: Date | string | null;
  sectionMeetings?: any[]; // Add section meetings prop
  mode?: 'real' | 'loading' | 'mock'; // Add calendar mode prop
  debug?: boolean; // Add debug prop
}

const TACard: React.FC<TACardProps> = ({
  ta,
  isSelected,
  onSelect,
  onViewDetails,
  isAvailableForPeriod = true,
  requiredStart,
  requiredEnd,
  sectionMeetings = [],
  mode,
  debug
}) => {
  const [showAvailability, setShowAvailability] = useState(false);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);
  const { toast } = useToast();

  // Handlers to keep calendar open when hovering over button or calendar
  const handleEnter = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowAvailability(true);
  };
  const handleLeave = () => {
    hoverTimeout.current = setTimeout(() => setShowAvailability(false), 80);
  };

  // Handle card click with conflict message
  const handleCardClick = () => {
    if (isAvailableForPeriod) {
      onSelect(ta.id);
    } else {
      // Show clear message about time conflict
      toast({
        title: "Time Conflict - TA Not Selectable",
        description: `${ta.name} is not available for the required meeting time. To assign this TA, please set the meeting time to flexible in the duty settings.`,
        variant: "destructive",
        className: "border-red-200 bg-red-50 text-red-800",
      });
    }
  };

  return (
    <div
      data-ta-id={ta.id}
      className={`border rounded-lg p-3 cursor-pointer transition-all relative select-none ${
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : isAvailableForPeriod
            ? 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
            : 'border-gray-200 bg-gray-100 text-gray-400 opacity-60'
      }`}
      onClick={handleCardClick}
      onMouseEnter={handleEnter}
      onMouseLeave={handleLeave}
      title={isAvailableForPeriod ? undefined : 'TA is not available for the required time'}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">
              {ta.name}
              {!isAvailableForPeriod && (
                <span className="ml-2 text-xs font-normal text-red-500">(Time Conflict)</span>
              )}
            </h4>
            {isSelected && isAvailableForPeriod && (
              <CheckCircle className="w-4 h-4 text-blue-600" />
            )}
          </div>
          <p className="text-xs text-gray-600 mb-1">{ta.email}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="capitalize">{ta.qualification}</span>
            <span>•</span>
            <span>Current: {ta.currentLoad}h</span>
            <span>•</span>
            <span className={
              isAvailableForPeriod
                ? 'font-medium text-green-600'
                : 'font-medium text-gray-400'
            }>
              Left hours: {ta.availableHours}h
            </span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="calendar-button p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            title="View availability"
            // Always allow hover/click for calendar
            disabled={false}
            aria-disabled={false}
          >
            {/* <Calendar className="w-3 h-3" /> */}
          </button>
          <button
            onClick={e => {
              e.stopPropagation();
              if (isAvailableForPeriod) onViewDetails(ta.id);
            }}
            className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
            disabled={!isAvailableForPeriod}
            aria-disabled={!isAvailableForPeriod}
          >
            View Details
          </button>
        </div>
      </div>

      {/* Availability Calendar */}
      <AvailabilityCalendar
        taId={ta.id}
        isVisible={showAvailability}
        onMouseEnter={handleEnter}
        onMouseLeave={handleLeave}
        requiredStart={requiredStart}
        requiredEnd={requiredEnd}
        isAvailableForPeriod={isAvailableForPeriod}
        sectionMeetings={sectionMeetings}
        mode={mode}
        debug={debug}
      />
    </div>
  );
};

export default TACard; 