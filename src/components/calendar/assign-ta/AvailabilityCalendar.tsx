'use client';

import React, { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Calendar } from 'lucide-react';

interface AvailabilityBlock {
  id: string;
  dayOfWeek: number; // 0 = Sunday, 1 = Monday, etc.
  startTime: string; // "HH:MM:SS"
  endTime: string;   // "HH:MM:SS"
}

interface AvailabilityCalendarProps {
  taId: string;
  isVisible: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
  requiredStart?: Date | string | null;
  requiredEnd?: Date | string | null;
  isAvailableForPeriod?: boolean;
  sectionMeetings?: any[]; // Add section meetings prop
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
  requiredStart,
  requiredEnd,
  isAvailableForPeriod = true,
  sectionMeetings = []
}) => {
  const [availability, setAvailability] = useState<AvailabilityBlock[]>([]);
  const [loading, setLoading] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const calendarRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMounted(true); }, []);

  // Calculate required times from section meetings
  const getRequiredTimesFromMeetings = () => {
    if (!sectionMeetings || sectionMeetings.length === 0) {
      return { start: null, end: null, dayOfWeek: null };
    }
    
    // Use the first meeting with time information
    const meetingWithTime = sectionMeetings.find(m => m.startTime && m.endTime);
    if (!meetingWithTime) {
      return { start: null, end: null, dayOfWeek: null };
    }
    
    return {
      start: meetingWithTime.startTime,
      end: meetingWithTime.endTime,
      dayOfWeek: meetingWithTime.dayOfWeek
    };
  };

  const sectionTimes = getRequiredTimesFromMeetings();
  const effectiveRequiredStart = requiredStart || sectionTimes.start;
  const effectiveRequiredEnd = requiredEnd || sectionTimes.end;
  const effectiveDayOfWeek = sectionTimes.dayOfWeek;

  console.log('🔍 [DEBUG] AvailabilityCalendar - Section data:', {
    sectionMeetings: sectionMeetings,
    sectionTimes,
    effectiveRequiredStart,
    effectiveRequiredEnd,
    firstMeeting: sectionMeetings[0]
  });

  useEffect(() => {
    if (isVisible && taId) {
      fetchAvailability();
    }
  }, [isVisible, taId]);

  // Update position when visible
  useEffect(() => {
    if (isVisible) {
      const updatePosition = () => {
        // Find the modal content container using data attribute
        const modal = document.querySelector('[data-modal-content="true"]');
        console.log('🔍 [DEBUG] Modal element found:', modal);
        if (modal) {
          const modalRect = modal.getBoundingClientRect();
          const calendarHeight = calendarRef.current?.offsetHeight || 320; // fallback height
          const calendarWidth = 200; // calendar width from CSS
          const margin = 16;
          
          // Position at right bottom corner of modal content
          const left = modalRect.right - calendarWidth - margin;
          const top = modalRect.bottom - calendarHeight - margin;
          
          console.log('🔍 [DEBUG] Positioning:', {
            modalRect: { right: modalRect.right, bottom: modalRect.bottom },
            calendarSize: { width: calendarWidth, height: calendarHeight },
            position: { left, top }
          });
          
          setPosition({
            x: left,
            y: top
          });
        } else {
          console.log('❌ [DEBUG] Modal element not found');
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

  // Helper: is a cell in the required section time?
  function isCellInSection(day: number, hour: number) {
    if (!sectionMeetings || sectionMeetings.length === 0) {
      return false;
    }
    
    // Check ALL section meetings, not just the first one
    for (const meeting of sectionMeetings) {
      if (!meeting.startTime || !meeting.endTime || meeting.dayOfWeek === undefined) {
        continue;
      }
      
      // Check if this cell matches this meeting's day and time
      if (day !== meeting.dayOfWeek) {
        continue;
      }
      
      const startHour = parseInt(meeting.startTime.split(':')[0], 10);
      const endHour = parseInt(meeting.endTime.split(':')[0], 10);
      
      if (hour >= startHour && hour < endHour) {
        console.log('🔍 [DEBUG] Cell matches section meeting:', {
          day,
          hour,
          meetingDay: meeting.dayOfWeek,
          startHour,
          endHour,
          meeting: `${meeting.courseSubject} ${meeting.courseNumber} - ${meeting.offeringSection}`
        });
        return true;
      }
    }
    
    return false;
  }

  // Helper: is a cell a conflict (required but unavailable)?
  function isCellConflict(day: number, hour: number) {
    return isCellInSection(day, hour) && grid[day][hour];
  }

  // Helper: is a cell required and available?
  function isCellRequiredAndAvailable(day: number, hour: number) {
    return isCellInSection(day, hour) && !grid[day][hour];
  }

  // Helper: get cell tooltip text
  function getCellTooltip(day: number, hour: number): string {
    const dayName = dayNames[day];
    const timeRange = `${hour}:00 - ${hour + 1}:00`;
    const inSection = isCellInSection(day, hour);
    const isAvailable = !grid[day][hour];
    
    if (inSection) {
      if (isAvailable) {
        return `${dayName} ${timeRange} - Section Meeting Time (TA Available)`;
      } else {
        return `${dayName} ${timeRange} - ⚠️ CONFLICT: Section Meeting Time (TA Unavailable)`;
      }
    } else if (isAvailable) {
      return `${dayName} ${timeRange} - TA Available`;
    } else {
      return `${dayName} ${timeRange} - TA Unavailable`;
    }
  }

  // Helper: count section meeting times
  function countSectionTimes(): number {
    let count = 0;
    for (let day = 0; day < 7; ++day) {
      for (let hour = 8; hour < 20; ++hour) {
        if (isCellInSection(day, hour)) {
          count++;
        }
      }
    }
    return count;
  }

  if (!isVisible || !mounted) return null;

  const conflictCount = countSectionTimes();

  const calendar = (
    <div
      className="fixed z-[70]"
      style={{ 
        pointerEvents: 'auto', 
        left: `${position.x}px`, 
        top: `${position.y}px` 
      }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div ref={calendarRef} className={`bg-white border rounded-lg shadow-lg p-2 w-[200px] ${!isAvailableForPeriod ? 'border-red-400' : 'border-gray-300'}`}
      >
        <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-gray-700">
          <Calendar className="w-3 h-3" />
          Section Times & TA Availability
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
                    const isAvailable = !unavailable[hour];
                    let cellClass = 'w-4 h-3 rounded-sm border-2 relative transition-colors hover:opacity-80 ';
                    
                    if (inSection) {
                      if (isAvailable) {
                        // Section meeting time + TA available: Green background, green border
                        cellClass += 'bg-green-500 border-green-400 shadow-sm';
                      } else {
                        // Section meeting time + TA unavailable: Red background, red border (conflict!)
                        cellClass += 'bg-red-500 border-red-600 shadow-sm';
                      }
                    } else {
                      if (isAvailable) {
                        // TA available: Light green background, green border
                        cellClass += 'bg-green-100 border-green-400';
                      } else {
                        // TA unavailable: Light gray background, grey border
                        cellClass += 'bg-gray-100 border-gray-300';
                      }
                    }
                    
                    return (
                      <div
                        key={dayIdx}
                        className={cellClass}
                        title={getCellTooltip(dayIdx, hour)}
                      />
                    );
                  })}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        {/* Legend */}
        <div className="mt-1 pt-1 border-t border-gray-50">
          <div className="flex flex-wrap gap-1 text-[7px] text-gray-400 items-center justify-center">
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-1.5 bg-green-500 rounded-sm"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-1.5 bg-red-500 rounded-sm"></div>
              <span>Conflict</span>
            </div>
            <div className="flex items-center gap-0.5">
              <div className="w-1.5 h-1.5 bg-gray-100 border border-gray-300 rounded-sm"></div>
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