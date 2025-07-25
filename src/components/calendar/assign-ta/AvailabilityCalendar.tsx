'use client';

import React, { useState, useEffect } from 'react';
import { Calendar, Clock } from 'lucide-react';

interface AvailabilityBlock {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string;
  endTime: string;
}

interface AvailabilityCalendarProps {
  taId: string;
  isVisible: boolean;
}

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  taId,
  isVisible
}) => {
  const [availability, setAvailability] = useState<AvailabilityBlock[]>([]);
  const [loading, setLoading] = useState(false);

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  useEffect(() => {
    if (isVisible && taId) {
      fetchAvailability();
    }
  }, [isVisible, taId]);

  const fetchAvailability = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/ta-assigning/availability/${taId}`);
      if (response.ok) {
        const data = await response.json();
        setAvailability(data);
      }
    } catch (error) {
      console.error('Failed to fetch availability:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatTime = (timeString: string) => {
    // Convert "HH:MM:SS" to "HH:MM"
    return timeString.substring(0, 5);
  };

  const getAvailabilityForDay = (dayOfWeek: number) => {
    return availability.filter(block => block.dayOfWeek === dayOfWeek);
  };

  if (!isVisible) return null;

  return (
    <div className="absolute bottom-full right-0 mb-2 bg-white border border-gray-200 rounded-lg shadow-lg p-3 w-64 z-50">
      <div className="flex items-center gap-2 mb-3 text-sm font-semibold text-gray-700">
        <Calendar className="w-4 h-4" />
        Weekly Availability
      </div>
      
      {loading ? (
        <div className="text-xs text-gray-500 text-center py-2">Loading...</div>
      ) : (
        <div className="space-y-2">
          {dayNames.map((dayName, dayIndex) => {
            const dayBlocks = getAvailabilityForDay(dayIndex);
            const hasAvailability = dayBlocks.length > 0;
            
            return (
              <div key={dayIndex} className="flex items-center gap-2 text-xs">
                <div className={`w-12 font-medium ${hasAvailability ? 'text-gray-900' : 'text-gray-400'}`}>
                  {dayName}
                </div>
                <div className="flex-1">
                  {hasAvailability ? (
                    <div className="flex flex-wrap gap-1">
                      {dayBlocks.map((block, blockIndex) => (
                        <span
                          key={block.id}
                          className="px-1.5 py-0.5 bg-green-100 text-green-800 rounded text-xs font-medium"
                        >
                          {formatTime(block.startTime)}-{formatTime(block.endTime)}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <span className="text-red-500 font-medium">Unavailable</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      
      <div className="mt-3 pt-2 border-t border-gray-100 text-xs text-gray-500">
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 bg-green-100 rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-1 mt-1">
          <div className="w-3 h-3 bg-red-100 rounded"></div>
          <span>Unavailable</span>
        </div>
      </div>
    </div>
  );
};

export default AvailabilityCalendar; 