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

const HOURS = Array.from({ length: 24 }, (_, i) => i); // 0-23
const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const WORKING_HOURS = Array.from({ length: 12 }, (_, i) => i + 8); // 8-19 (8:00–20:00)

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

  useEffect(() => { setMounted(true); }, []);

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
      style={{ pointerEvents: 'auto', right: '2rem', top: '7rem' }}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      <div className="bg-white border border-gray-200 rounded-lg shadow-lg p-1 w-[220px]">
        <div className="flex items-center gap-2 mb-1 text-[10px] font-semibold text-gray-700">
          <Calendar className="w-3 h-3" />
          Weekly Availability
        </div>
        {loading ? (
          <div className="text-[9px] text-gray-500 text-center py-1">Loading...</div>
        ) : (
          <div className="overflow-x-auto">
            <div className="grid grid-cols-8 gap-0.5">
              <div></div>
              {dayNames.map(day => (
                <div key={day} className="text-center text-[9px] font-medium text-gray-700 pb-0.5">{day}</div>
              ))}
              {WORKING_HOURS.map(hour => (
                <React.Fragment key={hour}>
                  <div className="text-right pr-1 text-[9px] text-gray-400">{hour}:00</div>
                  {grid.map((unavailable, dayIdx) => (
                    <div
                      key={dayIdx}
                      className={`w-3 h-2 rounded-sm ${unavailable[hour] ? 'bg-red-200' : 'bg-green-100'} border border-gray-100`}
                      title={`${dayNames[dayIdx]} ${hour}:00 - ${hour+1}:00`}
                    />
                  ))}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
        <div className="mt-1 flex gap-2 text-[9px] text-gray-500 items-center">
          <div className="w-2 h-2 bg-green-100 border border-gray-200 rounded-sm inline-block"></div> Available
          <div className="w-2 h-2 bg-red-200 border border-gray-200 rounded-sm inline-block"></div> Unavailable
        </div>
      </div>
    </div>
  );

  return createPortal(calendar, document.body);
};

export default AvailabilityCalendar; 