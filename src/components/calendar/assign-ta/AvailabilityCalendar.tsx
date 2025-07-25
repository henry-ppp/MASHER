'use client';

import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Calendar } from 'lucide-react';

interface AvailabilityBlock {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string; // "HH:MM:SS"
  endTime: string;   // "HH:MM:SS"
}

interface SectionMeetingTime {
  start?: Date | string;
  end?: Date | string;
  dayOfWeek?: number;
  startTime?: string;
  endTime?: string;
}
interface AvailabilityCalendarProps {
  taId: string;
  isVisible: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  sectionMeetings?: SectionMeetingTime[];
  isAvailableForPeriod?: boolean;
}

const WORKING_HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8-19 (8:00–20:00)
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

function timeStringToHour(time: string) {
  // "HH:MM:SS" => hour as int
  return parseInt(time.split(':')[0], 10);
}

function getUnavailableHoursForDay(blocks: AvailabilityBlock[]): boolean[] {
  // Returns an array of 24 booleans: true if unavailable at that hour
  const available = Array(24).fill(false);
  for (const block of blocks) {
    const start = timeStringToHour(block.startTime);
    const end = timeStringToHour(block.endTime);
    for (let h = start; h < end; ++h) {
      available[h] = true;
    }
  }
  // Invert: unavailable = !available
  return available.map(a => !a);
}

const AvailabilityCalendar: React.FC<AvailabilityCalendarProps> = ({
  taId,
  isVisible,
  onMouseEnter,
  onMouseLeave,
  sectionMeetings = [],
  isAvailableForPeriod = true
}) => {
  const [availability, setAvailability] = useState<AvailabilityBlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  useEffect(() => { setMounted(true); }, []);

  useEffect(() => {
    if (isVisible && taId) {
      fetchAvailability();
    }
  }, [isVisible, taId]);

  // Update position when visible
  useEffect(() => {
    if (isVisible) {
      const updatePosition = () => {
        const button = document.querySelector(`[data-ta-id="${taId}"] .calendar-button`);
        if (button) {
          const rect = button.getBoundingClientRect();
          setPosition({
            x: rect.right + 8,
            y: rect.top - 20
          });
        }
      };
      
      updatePosition();
      window.addEventListener('scroll', updatePosition);
      window.addEventListener('resize', updatePosition);
      
      return () => {
        window.removeEventListener('scroll', updatePosition);
        window.removeEventListener('resize', updatePosition);
      };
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

  // Build a 7x24 grid: true if unavailable
  const grid: boolean[][] = Array(7).fill(null).map(() => Array(24).fill(true));
  for (let day = 0; day < 7; ++day) {
    const blocks = availability.filter(b => b.dayOfWeek === day);
    const unavailable = getUnavailableHoursForDay(blocks);
    grid[day] = unavailable;
  }

  // Helper: is a cell in any required section time?
  function isCellInSection(day: number, hour: number) {
    if (!sectionMeetings || sectionMeetings.length === 0) return false;
    return sectionMeetings.some(meeting => {
      if (meeting.dayOfWeek === undefined || !meeting.startTime || !meeting.endTime) return false;
      if (day !== meeting.dayOfWeek) return false;
      // Parse hour/minute from 'HH:MM:SS'
      const [startHour, startMin] = meeting.startTime.split(':').map(Number);
      const [endHour, endMin] = meeting.endTime.split(':').map(Number);
      // Mark all hours from startHour up to (but not including) endHour,
      // and include the ending hour if endMin > 0
      if (hour < startHour) return false;
      if (hour > endHour || (hour === endHour && endMin === 0)) return false;
      if (hour === endHour && endMin > 0) return true;
      return hour >= startHour && hour < endHour;
    });
  }

  // Helper: is a cell a conflict (required but unavailable)?
  function isCellConflict(day: number, hour: number) {
    return isCellInSection(day, hour) && grid[day][hour];
  }

  // Helper: is a cell required and available?
  function isCellRequiredAndAvailable(day: number, hour: number) {
    return isCellInSection(day, hour) && !grid[day][hour];
  }

  if (!isVisible || !mounted) return null;

  const calendar = (
    <div
      className="fixed z-[120]"
      style={{ 
        pointerEvents: 'auto', 
        left: `${position.x}px`, 
        top: `${position.y}px` 
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className={`bg-white border rounded-lg shadow-lg p-2 w-[200px] ${!isAvailableForPeriod ? 'border-red-400' : 'border-gray-200'}`}
      >
        <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-gray-700">
          <Calendar className="w-3 h-3" />
          Weekly Availability
          {!isAvailableForPeriod && (
            <span className="ml-2 px-2 py-0.5 bg-red-100 text-red-700 rounded text-[10px] font-normal">Conflict</span>
          )}
        </div>
        
        {loading ? (
          <div className="text-[9px] text-gray-500 text-center py-2">Loading...</div>
        ) : (
          <div className="overflow-hidden">
            {/* Grid Header - Day Names */}
            <div className="grid grid-cols-8 gap-px mb-1">
              <div className="w-4"></div> {/* Empty corner */}
              {dayNames.map(day => (
                <div key={day} className="text-center text-[8px] font-medium text-gray-700 py-0.5">
                  {day}
                </div>
              ))}
            </div>
            {/* Grid Body - Time Slots */}
            <div className="grid grid-cols-8 gap-px">
              {WORKING_HOURS.map(hour => (
                <React.Fragment key={hour}>
                  {/* Time Label */}
                  <div className="text-right pr-1 text-[7px] text-gray-500 py-0.5 leading-none">
                    {hour}:00
                  </div>
                  {/* Day Cells */}
                  {grid.map((unavailable, dayIdx) => {
                    const inSection = isCellInSection(dayIdx, hour);
                    const isConflict = isCellConflict(dayIdx, hour);
                    const isReqAvail = isCellRequiredAndAvailable(dayIdx, hour);
                    let cellClass = 'w-4 h-3 rounded-sm border relative transition-colors hover:opacity-80 flex items-center justify-center text-[10px] font-bold ';
                    let icon = null;
                    if (isConflict) {
                      cellClass += 'bg-gray-200 border-gray-300 text-red-700';
                      icon = '✗';
                    } else if (isReqAvail) {
                      cellClass += 'bg-green-200 border-green-300 text-green-700';
                      icon = '✓';
                    } else if (inSection) {
                      cellClass += 'bg-yellow-100 border-yellow-300';
                    } else if (!unavailable[hour]) {
                      cellClass += 'bg-green-200 border-green-300 text-green-700';
                      icon = '✓';
                    } else {
                      cellClass += 'bg-gray-200 border-gray-300';
                    }
                    return (
                      <div
                        key={dayIdx}
                        className={cellClass}
                        title={
                          `${dayNames[dayIdx]} ${hour}:00 - ${hour+1}:00` +
                          (isConflict ? ' (Conflict)' : isReqAvail ? ' (Section Required & Available)' : inSection ? ' (Section Required)' : !unavailable[hour] ? ' (Available)' : ' (Unavailable)')
                        }
                      >
                        {icon}
                      </div>
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        {/* Legend */}
        <div className="mt-2 pt-1 border-t border-gray-100">
          <div className="flex flex-wrap gap-2 text-[8px] text-gray-600 items-center">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-200 border border-green-300 rounded-sm flex items-center justify-center text-[10px] font-bold">✓</div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-gray-200 border border-gray-300 rounded-sm flex items-center justify-center text-[10px] font-bold text-red-700">✗</div>
              <span>Conflict</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-yellow-100 border border-yellow-300 rounded-sm"></div>
              <span>Section Required</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-gray-200 border border-gray-300 rounded-sm"></div>
              <span>Unavailable</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(calendar, document.body);
};

export default AvailabilityCalendar; 