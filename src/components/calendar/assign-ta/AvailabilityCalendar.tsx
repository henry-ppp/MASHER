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

interface AvailabilityCalendarProps {
  taId: string;
  isVisible: boolean;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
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
  onMouseLeave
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
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-2 w-[200px]">
        <div className="flex items-center gap-1 mb-2 text-xs font-semibold text-gray-700">
          <Calendar className="w-3 h-3" />
          Weekly Availability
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
                  {grid.map((unavailable, dayIdx) => (
                    <div
                      key={dayIdx}
                      className={`w-4 h-3 rounded-sm border ${
                        unavailable[hour] 
                          ? 'bg-red-200 border-red-300' 
                          : 'bg-green-200 border-green-300'
                      } transition-colors hover:opacity-80`}
                      title={`${dayNames[dayIdx]} ${hour}:00 - ${hour+1}:00`}
                    />
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        
        {/* Legend */}
        <div className="mt-2 pt-1 border-t border-gray-100">
          <div className="flex items-center justify-between text-[8px] text-gray-600">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-200 border border-green-300 rounded-sm"></div>
              <span>Available</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-red-200 border border-red-300 rounded-sm"></div>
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