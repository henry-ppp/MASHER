import React, { useState, useRef, useCallback, useEffect, useMemo } from "react";

interface TimeSlot {
  id: string;
  day: string;
  time: string;
  selected: boolean;
  hour: number;
  minute: number;
}

interface WeeklyAvailabilityFormProps {
  data?: Record<string, any>;
  onChange?: (data: Record<string, any>) => void;
}

const WeeklyAvailabilityForm: React.FC<WeeklyAvailabilityFormProps> = ({ data, onChange }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [dragStartSlot, setDragStartSlot] = useState<string | null>(null);
  const [dragMode, setDragMode] = useState<'select' | 'deselect'>('select');
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [userRoles, setUserRoles] = useState<string[]>([]);
  const dragRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "{}");
    setUserRoles(user.roles || []);
  }, []);

  const isGraduate = userRoles.includes('grad_student');

  // Generate time slots from 8 AM to 8 PM in 30-minute increments
  const generateTimeSlots = (): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    
    for (let hour = 8; hour <= 20; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        for (const day of days) {
          const startTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
          const endHour = minute === 30 ? hour + 1 : hour;
          const endMinute = minute === 30 ? 0 : 30;
          const endTime = `${endHour.toString().padStart(2, '0')}:${endMinute.toString().padStart(2, '0')}`;
          const timeString = `${startTime} - ${endTime}`;
          const id = `${day.toLowerCase()}-${hour}-${minute}`;
          
          slots.push({
            id,
            day,
            time: timeString,
            selected: false,
            hour,
            minute
          });
        }
      }
    }
    
    return slots;
  };

  // Memoize timeSlots to prevent infinite re-renders
  const timeSlots = useMemo(() => generateTimeSlots(), []);

  const [availability, setAvailability] = useState<TimeSlot[]>(() => {
    let selectedMap: Record<string, boolean> = {};
    if (Array.isArray(data?.availability)) {
      selectedMap = Object.fromEntries(
        data.availability.map((slot: any) => [slot.id, !!slot.selected])
      );
    } else if (data?.availability && typeof data.availability === 'object') {
      // Handle new selectedRanges format
      const ranges = data.availability;
      Object.values(ranges).forEach((range: any) => {
        if (range && range.slots && Array.isArray(range.slots)) {
          // Mark all slots in this range as selected
          range.slots.forEach((slot: any) => {
            if (slot && slot.id) {
              selectedMap[slot.id] = true;
            }
          });
        }
      });
    }
    return timeSlots.map(slot => ({
      ...slot,
      selected: !!selectedMap[slot.id]
    }));
  });

  // Update availability when data prop changes
  useEffect(() => {
    console.log('🔍 WeeklyAvailabilityForm - received data:', data);
    console.log('🔍 WeeklyAvailabilityForm - data.availability:', data?.availability);
    console.log('🔍 WeeklyAvailabilityForm - data.availability type:', typeof data?.availability);
    console.log('🔍 WeeklyAvailabilityForm - data.availability keys:', data?.availability ? Object.keys(data.availability) : 'no keys');
    
    if (data?.availability) {
      let selectedMap: Record<string, boolean> = {};
      if (Array.isArray(data.availability)) {
        console.log('🔍 WeeklyAvailabilityForm - data.availability is array');
        selectedMap = Object.fromEntries(
          data.availability.map((slot: any) => [slot.id, !!slot.selected])
        );
      } else if (typeof data.availability === 'object') {
        console.log('🔍 WeeklyAvailabilityForm - data.availability is object');
        // Handle new selectedRanges format
        const ranges = data.availability;
        Object.values(ranges).forEach((range: any) => {
          if (range && range.slots && Array.isArray(range.slots)) {
            // Mark all slots in this range as selected
            range.slots.forEach((slot: any) => {
              if (slot && slot.id) {
                selectedMap[slot.id] = true;
              }
            });
          }
        });
      }
      
      console.log('🔍 WeeklyAvailabilityForm - selectedMap created:', selectedMap);
      console.log('🔍 WeeklyAvailabilityForm - selectedMap keys:', Object.keys(selectedMap));
      
      setAvailability(timeSlots.map(slot => ({
        ...slot,
        selected: !!selectedMap[slot.id]
      })));
    } else {
      console.log('🔍 WeeklyAvailabilityForm - no data.availability found');
    }
  }, [data?.availability]);

  const updateAvailability = useCallback((updatedSlots: TimeSlot[]) => {
    setAvailability(updatedSlots);
    
    if (onChange) {
      // Get grouped time ranges from the updated slots
      const selectedSlots = updatedSlots.filter(slot => slot.selected);
      const groupedByDay: Record<string, TimeSlot[]> = {};
      
      // Group slots by day
      selectedSlots.forEach(slot => {
        if (!groupedByDay[slot.day]) {
          groupedByDay[slot.day] = [];
        }
        groupedByDay[slot.day].push(slot);
      });

      const ranges: Array<{day: string, startTime: string, endTime: string}> = [];

      // Process each day
      Object.entries(groupedByDay).forEach(([day, slots]) => {
        // Sort slots by hour and minute
        slots.sort((a, b) => {
          if (a.hour !== b.hour) return a.hour - b.hour;
          return a.minute - b.minute;
        });

        let currentRange: {start: TimeSlot, end: TimeSlot} | null = null;

        slots.forEach(slot => {
          if (!currentRange) {
            currentRange = { start: slot, end: slot };
          } else {
            // Check if this slot is consecutive to the current range
            const currentEndHour = currentRange.end.hour;
            const currentEndMinute = currentRange.end.minute;
            const nextStartHour = slot.hour;
            const nextStartMinute = slot.minute;

            // Calculate if slots are consecutive (30-minute intervals)
            const currentEndTotalMinutes = currentEndHour * 60 + currentEndMinute;
            const nextStartTotalMinutes = nextStartHour * 60 + nextStartMinute;
            
            if (nextStartTotalMinutes === currentEndTotalMinutes + 30) {
              // Consecutive slot, extend the range
              currentRange.end = slot;
            } else {
              // Break in selection, save current range and start new one
              if (currentRange.start && currentRange.end) {
                ranges.push({
                  day: currentRange.start.day,
                  startTime: `${currentRange.start.hour.toString().padStart(2, '0')}:${currentRange.start.minute.toString().padStart(2, '0')}`,
                  endTime: `${(currentRange.end.hour + (currentRange.end.minute === 30 ? 1 : 0)).toString().padStart(2, '0')}:${currentRange.end.minute === 30 ? '00' : '30'}`
                });
              }
              currentRange = { start: slot, end: slot };
            }
          }
        });

        // Don't forget to add the last range
        if (currentRange && currentRange.start && currentRange.end) {
          ranges.push({
            day: currentRange.start.day,
            startTime: `${currentRange.start.hour.toString().padStart(2, '0')}:${currentRange.start.minute.toString().padStart(2, '0')}`,
            endTime: `${(currentRange.end.hour + (currentRange.end.minute === 30 ? 1 : 0)).toString().padStart(2, '0')}:${currentRange.end.minute === 30 ? '00' : '30'}`
          });
        }
      });
      
      console.log('🔍 Generated ranges:', ranges);
      // Save both individual slots (for internal use) and grouped ranges (for display/saving)
      const selectedSlotsMap = selectedSlots.reduce((acc, slot) => {
        acc[slot.id] = slot;
        return acc;
      }, {} as Record<string, TimeSlot>);
      
      // Convert selectedSlotsMap to selectedRanges with flexible intervals
      const selectedRanges = (ranges || []).reduce((acc, range, index) => {
        try {
          // Skip invalid ranges
          if (!range || typeof range !== 'object') {
            console.warn('Invalid range object:', range);
            return acc;
          }
          
          if (!range.day || !range.startTime || !range.endTime) {
            console.warn('Missing required range properties:', range);
            return acc;
          }
          
          // Get the slots that make up this range
          const rangeSlots = selectedSlots.filter(slot => {
            try {
              const slotStartTime = `${slot.hour.toString().padStart(2, '0')}:${slot.minute.toString().padStart(2, '0')}`;
              const slotEndTime = slot.minute === 30 
                ? `${(slot.hour + 1).toString().padStart(2, '0')}:00`
                : `${slot.hour.toString().padStart(2, '0')}:30`;
              
              return slot.day === range.day && 
                     slotStartTime >= range.startTime && 
                     slotEndTime <= range.endTime;
            } catch (error) {
              console.warn('Error processing slot:', slot, error);
              return false;
            }
          });
          
          // Only include the range if it has selected slots
          if (rangeSlots.length > 0) {
            // Convert time strings to hour-minute format for the key
            const [startHour, startMinute] = range.startTime.split(':').map(Number);
            
            // Convert day name to dayOfWeek integer (0=Sunday, 6=Saturday)
            const dayMap: Record<string, number> = {
              'sunday': 0, 'monday': 1, 'tuesday': 2, 'wednesday': 3,
              'thursday': 4, 'friday': 5, 'saturday': 6
            };
            
            const rangeKey = `${range.day.toLowerCase()}-${startHour}-${startMinute}`;
            acc[rangeKey] = {
              id: rangeKey,
              dayOfWeek: dayMap[range.day.toLowerCase()] || 0,
              startTime: range.startTime,
              endTime: range.endTime,
              selected: true,
              slots: rangeSlots
            };
          }
        } catch (error) {
          console.error('Error processing range:', range, error);
        }
        
        return acc;
      }, {} as Record<string, any>);
      
      onChange({ 
        availability: selectedRanges
      });
    }
  }, [onChange]);

  const handleTimeSlotChange = useCallback((slotId: string, forceValue?: boolean) => {
    const updatedAvailability = availability.map(slot =>
      slot.id === slotId ? { 
        ...slot, 
        selected: forceValue !== undefined ? forceValue : !slot.selected 
      } : slot
    );
    
    updateAvailability(updatedAvailability);
  }, [availability, updateAvailability]);

  const handleMouseDown = (e: React.MouseEvent, slotId: string) => {
    e.preventDefault();
    const slot = availability.find(s => s.id === slotId);
    if (!slot) return;

    setIsDragging(true);
    setDragStartSlot(slotId);
    setDragMode(slot.selected ? 'deselect' : 'select');
    
    // Toggle the starting slot
    handleTimeSlotChange(slotId);
  };

  const handleMouseEnter = useCallback((slotId: string) => {
    if (isDragging && dragStartSlot) {
      const slot = availability.find(s => s.id === slotId);
      if (slot && slot.selected !== (dragMode === 'select')) {
        handleTimeSlotChange(slotId, dragMode === 'select');
      }
    }
  }, [isDragging, dragStartSlot, dragMode, availability, handleTimeSlotChange]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDragStartSlot(null);
    setDragMode('select');
  }, []);

  // Add event listeners for mouse up outside the component
  React.useEffect(() => {
    const handleGlobalMouseUp = () => {
      setIsDragging(false);
      setDragStartSlot(null);
      setDragMode('select');
    };

    document.addEventListener('mouseup', handleGlobalMouseUp);
    return () => {
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, []);

  const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  const formatTime = (hour: number, minute: number = 0) => {
    if (hour === 0) return "12:00 AM";
    if (hour < 12) return `${hour}:${minute.toString().padStart(2, '0')} AM`;
    if (hour === 12) return `12:${minute.toString().padStart(2, '0')} PM`;
    return `${hour - 12}:${minute.toString().padStart(2, '0')} PM`;
  };

  const getTimeSlotsByDay = (day: string) => {
    return availability.filter(slot => slot.day === day);
  };

  const handleDayClick = (day: string) => {
    setSelectedDay(selectedDay === day ? null : day);
  };

  const handleQuickSelect = (action: 'select' | 'deselect', target?: 'day' | 'time' | 'all') => {
    let updatedSlots = [...availability];
    
    if (target === 'day' && selectedDay) {
      // Select/deselect all slots for the selected day
      updatedSlots = updatedSlots.map(slot => 
        slot.day === selectedDay ? { ...slot, selected: action === 'select' } : slot
      );
         } else if (target === 'time') {
       // Select/deselect all slots for a specific time range (e.g., 8 AM - 8 PM)
       updatedSlots = updatedSlots.map(slot => 
         slot.hour >= 8 && slot.hour <= 20 ? { ...slot, selected: action === 'select' } : slot
       );
    } else if (target === 'all') {
      // Select/deselect all slots
      updatedSlots = updatedSlots.map(slot => ({ ...slot, selected: action === 'select' }));
    }
    
    updateAvailability(updatedSlots);
  };

  const clearAll = () => {
    const updatedSlots = availability.map(slot => ({ ...slot, selected: false }));
    updateAvailability(updatedSlots);
  };

  const getSelectedCount = () => availability.filter(slot => slot.selected).length;
  const getTotalCount = () => availability.length;

  // Group consecutive selected time slots into ranges
  const getGroupedTimeSlots = () => {
    const selectedSlots = availability.filter(slot => slot.selected);
    const groupedByDay: Record<string, TimeSlot[]> = {};
    
    // Group slots by day
    selectedSlots.forEach(slot => {
      if (!groupedByDay[slot.day]) {
        groupedByDay[slot.day] = [];
      }
      groupedByDay[slot.day].push(slot);
    });

    const ranges: Array<{day: string, startTime: string, endTime: string}> = [];

    // Process each day
    Object.entries(groupedByDay).forEach(([day, slots]) => {
      // Sort slots by hour and minute
      slots.sort((a, b) => {
        if (a.hour !== b.hour) return a.hour - b.hour;
        return a.minute - b.minute;
      });

      let currentRange: {start: TimeSlot, end: TimeSlot} | null = null;

      slots.forEach(slot => {
        if (!currentRange) {
          currentRange = { start: slot, end: slot };
        } else {
          // Check if this slot is consecutive to the current range
          const currentEndHour = currentRange.end.hour;
          const currentEndMinute = currentRange.end.minute;
          const nextStartHour = slot.hour;
          const nextStartMinute = slot.minute;

          // Calculate if slots are consecutive (30-minute intervals)
          const currentEndTotalMinutes = currentEndHour * 60 + currentEndMinute;
          const nextStartTotalMinutes = nextStartHour * 60 + nextStartMinute;
          
          if (nextStartTotalMinutes === currentEndTotalMinutes + 30) {
            // Consecutive slot, extend the range
            currentRange.end = slot;
          } else {
            // Break in selection, save current range and start new one
            ranges.push({
              day: currentRange.start.day,
              startTime: `${currentRange.start.hour.toString().padStart(2, '0')}:${currentRange.start.minute.toString().padStart(2, '0')}`,
              endTime: `${(currentRange.end.hour + (currentRange.end.minute === 30 ? 1 : 0)).toString().padStart(2, '0')}:${currentRange.end.minute === 30 ? '00' : '30'}`
            });
            currentRange = { start: slot, end: slot };
          }
        }
      });

      // Don't forget to add the last range
      if (currentRange) {
        ranges.push({
          day: currentRange.start.day,
          startTime: `${currentRange.start.hour.toString().padStart(2, '0')}:${currentRange.start.minute.toString().padStart(2, '0')}`,
          endTime: `${(currentRange.end.hour + (currentRange.end.minute === 30 ? 1 : 0)).toString().padStart(2, '0')}:${currentRange.end.minute === 30 ? '00' : '30'}`
        });
      }
    });

    return ranges;
  };

  const colorScheme = isGraduate ? {
    bg: 'bg-gradient-to-r from-emerald-50 to-teal-50',
    border: 'border-emerald-200',
    text: 'text-emerald-800',
    badge: 'bg-emerald-200 text-emerald-800',
    content: 'text-emerald-700',
    empty: 'text-emerald-600',
    itemBorder: 'border-emerald-100',
    itemText: 'text-emerald-600'
  } : {
    bg: 'bg-gradient-to-r from-cyan-50 to-blue-50',
    border: 'border-cyan-200',
    text: 'text-cyan-800',
    badge: 'bg-cyan-200 text-cyan-800',
    content: 'text-cyan-700',
    empty: 'text-cyan-600',
    itemBorder: 'border-cyan-100',
    itemText: 'text-cyan-600'
  };

  return (
    <div className="space-y-6">
      <div className="border-b border-gray-200 pb-4">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">Weekly Availability</h2>
        <p className="text-gray-600">
          Select the time slots when you are <strong>NOT</strong> available for TA positions. 
          You can drag to select multiple time slots or use the quick selection tools below.
        </p>
      </div>

      {/* Quick Selection Tools */}
      <div className={`${colorScheme.bg} border ${colorScheme.border} rounded-lg p-4`}>
        <h3 className="text-sm font-medium text-gray-700 mb-3">Quick Selection Tools</h3>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => handleQuickSelect('select', 'all')}
            className="px-3 py-1 text-xs bg-red-100 text-red-700 rounded-md hover:bg-red-200 transition-colors"
          >
            Mark All Unavailable
          </button>
          <button
            onClick={() => handleQuickSelect('deselect', 'all')}
            className="px-3 py-1 text-xs bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 transition-colors"
          >
            Mark All Available
          </button>
          <button
            onClick={clearAll}
            className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-md hover:bg-green-200 transition-colors"
          >
            Clear All
          </button>
        </div>
        {selectedDay && (
          <div className="mt-3 flex gap-2">
            <span className="text-xs text-gray-600">Selected day: <strong>{selectedDay}</strong></span>
            <button
              onClick={() => handleQuickSelect('select', 'day')}
              className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors"
            >
              Mark {selectedDay} Unavailable
            </button>
            <button
              onClick={() => handleQuickSelect('deselect', 'day')}
              className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors"
            >
              Mark {selectedDay} Available
            </button>
          </div>
        )}
      </div>

      {/* Calendar */}
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm">
        {/* Calendar Header */}
        <div className="grid grid-cols-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-gray-200">
          <div className="p-2 font-semibold text-gray-700 text-xs">Time</div>
          {days.map(day => (
            <div 
              key={day} 
              className={`p-2 font-semibold text-gray-700 text-xs text-center cursor-pointer transition-colors ${
                selectedDay === day ? 'bg-blue-200 text-blue-800' : 'hover:bg-blue-100'
              }`}
              onClick={() => handleDayClick(day)}
            >
              {day}
            </div>
          ))}
        </div>

                          {/* Calendar Body */}
        <div className="max-h-none">
          {Array.from({ length: 26 }, (_, slotIndex) => {
            const hour = Math.floor(slotIndex / 2) + 8; // 8 AM to 8 PM
            const minute = (slotIndex % 2) * 30; // 0 or 30 minutes
            // Show the start time of the slot above the row
            const displayHour = hour;
            const displayMinute = minute;
            return (
              <div key={`${hour}-${minute}`} className="grid grid-cols-8 border-b border-gray-100 hover:bg-gray-50">
                <div className="p-1 text-xs text-gray-600 font-medium border-r border-gray-100 flex items-center justify-center bg-gray-50">
                  {formatTime(displayHour, displayMinute)}
                </div>
                {days.map(day => {
                  const slot = availability.find(s => s.day === day && s.hour === hour && s.minute === minute);
                  return (
                    <div
                      key={`${day}-${hour}-${minute}`}
                      className={`p-0.5 border-r border-gray-100 cursor-pointer transition-all duration-150 ${
                        slot?.selected 
                          ? 'bg-red-100 border-red-200' 
                          : 'hover:bg-gray-100'
                      } ${selectedDay === day ? 'ring-1 ring-blue-300' : ''}`}
                      onMouseDown={(e) => handleMouseDown(e, slot?.id || '')}
                      onMouseEnter={() => handleMouseEnter(slot?.id || '')}
                      onMouseUp={handleMouseUp}
                    >
                      <div className={`w-full h-3 rounded transition-all duration-150 ${
                        slot?.selected 
                          ? 'bg-gradient-to-r from-red-500 to-red-600 shadow-sm' 
                          : 'bg-gradient-to-r from-gray-200 to-gray-300 hover:from-gray-300 hover:to-gray-400'
                      }`} />
                    </div>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Time Slots Summary */}
      <div className={`${colorScheme.bg} border ${colorScheme.border} rounded-lg p-4`}>
        <h4 className={`text-sm font-medium ${colorScheme.text} mb-2 flex items-center justify-between`}>
          <span>Selected Unavailable Time Slots</span>
          <span className={`text-xs ${colorScheme.badge} px-2 py-1 rounded-full`}>
            {getGroupedTimeSlots().length} ranges
          </span>
        </h4>
        <div className={`text-sm ${colorScheme.content}`}>
          {availability.filter(slot => slot.selected).length === 0 ? (
            <p className={`${colorScheme.empty} italic`}>No time slots selected yet. Drag to select your unavailable times above.</p>
          ) : (
            <div className="space-y-1 max-h-32 overflow-y-auto">
              {getGroupedTimeSlots().map((range, index) => (
                <div key={`${range.day}-${range.startTime}-${range.endTime}`} className={`flex justify-between items-center py-1 px-2 bg-white rounded border ${colorScheme.itemBorder}`}>
                  <span className="font-medium">{range.day}</span>
                  <span className={colorScheme.itemText}>{range.startTime} - {range.endTime}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Legend and Stats */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center space-x-6 text-sm">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gradient-to-r from-gray-200 to-gray-300 rounded"></div>
            <span className="text-gray-600">Available</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-gradient-to-r from-red-500 to-red-600 rounded"></div>
            <span className="text-gray-600">Not Available</span>
          </div>
        </div>
        <div className="text-sm text-gray-600">
          <span className="font-medium">{getSelectedCount()}</span> of <span className="font-medium">{getTotalCount()}</span> slots marked as unavailable
        </div>
      </div>
    </div>
  );
};

export default WeeklyAvailabilityForm; 