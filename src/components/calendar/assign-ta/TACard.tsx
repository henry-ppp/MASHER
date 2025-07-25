'use client';

import React, { useState, useRef } from 'react';
import { CheckCircle, Calendar } from 'lucide-react';
import { TAData } from './types';
import AvailabilityCalendar from './AvailabilityCalendar';

interface TACardProps {
  ta: TAData;
  isSelected: boolean;
  onSelect: (taId: string) => void;
  onViewDetails: (taId: string) => void;
}

const TACard: React.FC<TACardProps> = ({
  ta,
  isSelected,
  onSelect,
  onViewDetails
}) => {
  const [showAvailability, setShowAvailability] = useState(false);
  const hoverTimeout = useRef<NodeJS.Timeout | null>(null);

  // Handlers to keep calendar open when hovering over button or calendar
  const handleEnter = () => {
    if (hoverTimeout.current) clearTimeout(hoverTimeout.current);
    setShowAvailability(true);
  };
  const handleLeave = () => {
    hoverTimeout.current = setTimeout(() => setShowAvailability(false), 80);
  };

  return (
    <div
      data-ta-id={ta.id}
      className={`border rounded-lg p-3 cursor-pointer transition-all relative ${
        isSelected
          ? 'border-blue-500 bg-blue-50 shadow-md'
          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
      }`}
      onClick={() => onSelect(ta.id)}
    >
      <div className="flex justify-between items-start">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-semibold text-gray-900 text-sm">{ta.name}</h4>
            {isSelected && (
              <CheckCircle className="w-4 h-4 text-blue-600" />
            )}
          </div>
          <p className="text-xs text-gray-600 mb-1">{ta.email}</p>
          <div className="flex items-center gap-3 text-xs text-gray-500">
            <span className="capitalize">{ta.qualification}</span>
            <span>•</span>
            <span>Current: {ta.currentLoad}h</span>
            <span>•</span>
            <span className="font-medium text-green-600">Available: {ta.availableHours}h</span>
          </div>
        </div>
        <div className="flex items-center gap-1">
          <button
            className="calendar-button p-1 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors"
            onMouseEnter={handleEnter}
            onMouseLeave={handleLeave}
            onClick={(e) => {
              e.stopPropagation();
              setShowAvailability(!showAvailability);
            }}
            title="View availability"
          >
            <Calendar className="w-3 h-3" />
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onViewDetails(ta.id);
            }}
            className="text-blue-600 hover:text-blue-800 text-xs font-medium px-2 py-1 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors"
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
      />
    </div>
  );
};

export default TACard; 