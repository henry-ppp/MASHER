'use client';

import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import { 
  ChevronLeft, ChevronRight, Calendar, Clock, Check, X, CalendarDays, 
  Minus, Plus, Eye, EyeOff, RotateCcw, Save, 
  Info, MousePointer, Move
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

interface FinalExamCalendarProps {
  examPeriodStart: Date;
  examPeriodEnd: Date;
  onAvailabilityChange: (unavailableSlots: UnavailableSlot[]) => void;
  existingUnavailability?: UnavailableSlot[];
}

interface UnavailableSlot {
  id: string;
  start: Date;
  end: Date;
  reason?: string;
}

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', 
  '16:00', '17:00', '18:00', '19:00', '20:00', '21:00', '22:00'
];

const DAYS_OF_WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function FinalExamCalendar({
  examPeriodStart,
  examPeriodEnd,
  onAvailabilityChange,
  existingUnavailability = []
}: FinalExamCalendarProps) {
  const [currentDate, setCurrentDate] = useState(examPeriodStart);
  
  // Generate a unique localStorage key based on exam period
  const localStorageKey = `finalExamAvailability_${examPeriodStart.toISOString().split('T')[0]}_${examPeriodEnd.toISOString().split('T')[0]}`;
  
  // Initialize state with localStorage data if available, otherwise use existing
  const [unavailableSlots, setUnavailableSlots] = useState<UnavailableSlot[]>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem(localStorageKey);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          // Convert date strings back to Date objects
          return parsed.map((slot: any) => ({
            ...slot,
            start: new Date(slot.start),
            end: new Date(slot.end)
          }));
        } catch (error) {
          console.error('Error parsing localStorage data:', error);
        }
      }
    }
    return existingUnavailability;
  });
  const [selectedSlot, setSelectedSlot] = useState<UnavailableSlot | null>(null);
  const [showReasonModal, setShowReasonModal] = useState(false);
  const [reason, setReason] = useState('');
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ date: Date; timeSlot: string } | null>(null);
  const [dragEnd, setDragEnd] = useState<{ date: Date; timeSlot: string } | null>(null);
  const [zoomLevel, setZoomLevel] = useState(1);

  const [showUnavailableOnly, setShowUnavailableOnly] = useState(false);
  const [selectionMode, setSelectionMode] = useState<'single' | 'multi'>('single');

  const [isHeaderHighlighted, setIsHeaderHighlighted] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);
  const dragTimeoutRef = useRef<NodeJS.Timeout>();

  // Save to localStorage whenever unavailableSlots changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(localStorageKey, JSON.stringify(unavailableSlots));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }
    }
  }, [unavailableSlots, localStorageKey]);

  // Calculate exam period dates (all days including weekends)
  const examDates = useMemo(() => {
    const dates = [];
    const current = new Date(examPeriodStart);
    while (current <= examPeriodEnd) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    return dates;
  }, [examPeriodStart, examPeriodEnd]);

  // Generate time slots for each day
  const generateTimeSlots = (date: Date) => {
    return TIME_SLOTS.map(time => {
      const [hours, minutes] = time.split(':').map(Number);
      
      // Create dates with explicit local time to avoid timezone issues
      const slotStart = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        hours,
        minutes,
        0,
        0
      );
      
      const slotEnd = new Date(
        date.getFullYear(),
        date.getMonth(),
        date.getDate(),
        hours + 1,
        minutes,
        0,
        0
      );
      
      return {
        start: slotStart,
        end: slotEnd,
        time: time,
        isUnavailable: unavailableSlots.some(slot => 
          slot.start.getTime() === slotStart.getTime() && 
          slot.end.getTime() === slotEnd.getTime()
        )
      };
    });
  };

  // Helper function to trigger header highlight animation
  const triggerHeaderHighlight = () => {
    setIsHeaderHighlighted(true);
    setTimeout(() => setIsHeaderHighlighted(false), 500);
  };

  // Navigation functions (week-based navigation)
  const goToPrevious = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() - 7);
    
    // Ensure we don't go before exam period start
    if (newDate >= examPeriodStart) {
      setCurrentDate(newDate);
      triggerHeaderHighlight();
    }
  };

  const goToNext = () => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + 7);
    
    // Ensure we don't go after exam period end
    if (newDate <= examPeriodEnd) {
      setCurrentDate(newDate);
      triggerHeaderHighlight();
    }
  };

  const goToToday = () => {
    const today = new Date();
    // If today is within exam period, go to today, otherwise go to exam start
    if (today >= examPeriodStart && today <= examPeriodEnd) {
      setCurrentDate(today);
    } else {
      setCurrentDate(examPeriodStart);
    }
    triggerHeaderHighlight();
  };

  // Get current week range for display
  const getCurrentWeekRange = () => {
    const weekStart = new Date(currentDate);
    weekStart.setDate(currentDate.getDate() - currentDate.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);
    
    return {
      start: weekStart,
      end: weekEnd
    };
  };

  // Slot management
  const toggleSlot = useCallback((date: Date, timeSlot: string) => {
    const [hours, minutes] = timeSlot.split(':').map(Number);
    
    // Create dates with explicit local time to avoid timezone issues
    const slotStart = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hours,
      minutes,
      0,
      0
    );
    
    const slotEnd = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      hours + 1,
      minutes,
      0,
      0
    );

    const existingSlot = unavailableSlots.find(slot => 
      slot.start.getTime() === slotStart.getTime() && 
      slot.end.getTime() === slotEnd.getTime()
    );

    if (existingSlot) {
      // Remove slot
      const updatedSlots = unavailableSlots.filter(slot => slot.id !== existingSlot.id);
      setUnavailableSlots(updatedSlots);

      onAvailabilityChange(updatedSlots);
    } else {
      // Add slot
      const newSlot: UnavailableSlot = {
        id: `${date.toISOString()}-${timeSlot}`,
        start: slotStart,
        end: slotEnd,
        reason: ''
      };
      setSelectedSlot(newSlot);
      setShowReasonModal(true);
    }
  }, [unavailableSlots, onAvailabilityChange]);

  const addUnavailableSlot = () => {
    if (selectedSlot && reason.trim()) {
      const slotWithReason = { ...selectedSlot, reason: reason.trim() };
      const updatedSlots = [...unavailableSlots, slotWithReason];
      setUnavailableSlots(updatedSlots);

      onAvailabilityChange(updatedSlots);
      setShowReasonModal(false);
      setSelectedSlot(null);
      setReason('');
    }
  };

  const saveChanges = () => {
    
    // Here you would typically save to backend
    console.log('Saving changes:', unavailableSlots);
  };

  const resetChanges = () => {
    setUnavailableSlots(existingUnavailability);
    // Clear localStorage since we're resetting to original state
    if (typeof window !== 'undefined') {
      localStorage.removeItem(localStorageKey);
    }
  };

  const clearAll = () => {
    setUnavailableSlots([]);
    onAvailabilityChange([]);
    // localStorage will be updated automatically via useEffect
  };

  const markAllUnavailable = () => {
    const allSlots: UnavailableSlot[] = [];
    examDates.forEach(date => {
      TIME_SLOTS.forEach(timeSlot => {
        const [hours, minutes] = timeSlot.split(':').map(Number);
        const slotStart = new Date(date);
        slotStart.setHours(hours, minutes, 0, 0);
        
        const slotEnd = new Date(slotStart);
        slotEnd.setHours(hours + 1, minutes, 0, 0);
        
        allSlots.push({
          id: `${date.toISOString()}-${timeSlot}`,
          start: slotStart,
          end: slotEnd,
          reason: 'Marked as unavailable'
        });
      });
    });
    setUnavailableSlots(allSlots);
    
    onAvailabilityChange(allSlots);
  };

  // Drag and select functionality
  const handleMouseDown = (date: Date, timeSlot: string) => {
    setIsDragging(true);
    setDragStart({ date, timeSlot });
    setDragEnd({ date, timeSlot });
  };

  const handleMouseEnter = (date: Date, timeSlot: string) => {
    if (isDragging && dragStart) {
      setDragEnd({ date, timeSlot });
    }
  };

  const handleMouseUp = () => {
    if (isDragging && dragStart && dragEnd) {
      // Determine the drag intention based on the starting slot
      const [startHours, startMinutes] = dragStart.timeSlot.split(':').map(Number);
      const startSlotStart = new Date(
        dragStart.date.getFullYear(),
        dragStart.date.getMonth(),
        dragStart.date.getDate(),
        startHours,
        startMinutes,
        0,
        0
      );
      const startSlotEnd = new Date(
        dragStart.date.getFullYear(),
        dragStart.date.getMonth(),
        dragStart.date.getDate(),
        startHours + 1,
        startMinutes,
        0,
        0
      );
      
      const startSlotIsUnavailable = unavailableSlots.some(slot => 
        slot.start.getTime() === startSlotStart.getTime() && 
        slot.end.getTime() === startSlotEnd.getTime()
      );
      
      // If starting from available slot, make all slots unavailable
      // If starting from unavailable slot, make all slots available
      const shouldMakeUnavailable = !startSlotIsUnavailable;
      
      // Get all slots between drag start and end
      const startDate = new Date(Math.min(dragStart.date.getTime(), dragEnd.date.getTime()));
      const endDate = new Date(Math.max(dragStart.date.getTime(), dragEnd.date.getTime()));
      
      const startTimeIndex = TIME_SLOTS.indexOf(dragStart.timeSlot);
      const endTimeIndex = TIME_SLOTS.indexOf(dragEnd.timeSlot);
      const minTimeIndex = Math.min(startTimeIndex, endTimeIndex);
      const maxTimeIndex = Math.max(startTimeIndex, endTimeIndex);
      
      const slotsInRange: UnavailableSlot[] = [];
      
      // Generate all slots in the drag range
      const currentDate = new Date(startDate);
      while (currentDate <= endDate) {
        if (examDates.some(examDate => examDate.toDateString() === currentDate.toDateString())) {
          for (let i = minTimeIndex; i <= maxTimeIndex; i++) {
            const timeSlot = TIME_SLOTS[i];
            const [hours, minutes] = timeSlot.split(':').map(Number);
            
            // Create dates with explicit local time to avoid timezone issues
            const slotStart = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              currentDate.getDate(),
              hours,
              minutes,
              0,
              0
            );
            
            const slotEnd = new Date(
              currentDate.getFullYear(),
              currentDate.getMonth(),
              currentDate.getDate(),
              hours + 1,
              minutes,
              0,
              0
            );
            
            slotsInRange.push({
              id: `${currentDate.toISOString()}-${timeSlot}`,
              start: slotStart,
              end: slotEnd,
              reason: ''
            });
          }
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      // Apply the consistent action to all slots
      let newUnavailableSlots = [...unavailableSlots];
      
      if (shouldMakeUnavailable) {
        // Add all slots that aren't already unavailable
        slotsInRange.forEach(slot => {
          const existingIndex = newUnavailableSlots.findIndex(s => 
            s.start.getTime() === slot.start.getTime() && 
            s.end.getTime() === slot.end.getTime()
          );
          
          if (existingIndex < 0) {
            newUnavailableSlots.push(slot);
          }
        });
      } else {
        // Remove all slots that are currently unavailable
        slotsInRange.forEach(slot => {
          const existingIndex = newUnavailableSlots.findIndex(s => 
            s.start.getTime() === slot.start.getTime() && 
            s.end.getTime() === slot.end.getTime()
          );
          
          if (existingIndex >= 0) {
            newUnavailableSlots.splice(existingIndex, 1);
          }
        });
      }
      
      setUnavailableSlots(newUnavailableSlots);
      onAvailabilityChange(newUnavailableSlots);
    }
    
    setIsDragging(false);
    setDragStart(null);
    setDragEnd(null);
  };

  // Prevent text selection during drag
  useEffect(() => {
    if (isDragging) {
      document.body.style.userSelect = 'none';
    } else {
      document.body.style.userSelect = 'auto';
    }
    
    return () => {
      document.body.style.userSelect = 'auto';
    };
  }, [isDragging]);

  // Check if a slot is in drag range
  const isInDragRange = (date: Date, timeSlot: string) => {
    if (!isDragging || !dragStart || !dragEnd) return false;
    
    const startDate = new Date(Math.min(dragStart.date.getTime(), dragEnd.date.getTime()));
    const endDate = new Date(Math.max(dragStart.date.getTime(), dragEnd.date.getTime()));
    
    const startTimeIndex = TIME_SLOTS.indexOf(dragStart.timeSlot);
    const endTimeIndex = TIME_SLOTS.indexOf(dragEnd.timeSlot);
    const minTimeIndex = Math.min(startTimeIndex, endTimeIndex);
    const maxTimeIndex = Math.max(startTimeIndex, endTimeIndex);
    const currentTimeIndex = TIME_SLOTS.indexOf(timeSlot);
    
    return date >= startDate && date <= endDate && 
           currentTimeIndex >= minTimeIndex && currentTimeIndex <= maxTimeIndex;
  };

  // Calculate summary
  const totalHours = examDates.length * TIME_SLOTS.length;
  const unavailableHours = unavailableSlots.length;

  // Render modern grid view
  const renderGridView = () => {
    // Calculate how many days to show based on zoom level
    const daysToShow = Math.max(7, Math.floor(14 / zoomLevel)); // More days when zoomed out
    const currentWeekStart = new Date(currentDate);
    currentWeekStart.setDate(currentDate.getDate() - currentDate.getDay());
    
    const weekDays = [];
    // Show more days based on zoom level
    for (let i = 0; i < daysToShow; i++) {
      const date = new Date(currentWeekStart);
      date.setDate(date.getDate() + i);
      weekDays.push(date);
    }
    
    // Calculate dynamic widths based on zoom level
    const slotWidth = Math.max(40, Math.floor(80 / zoomLevel)); // Narrower slots when zoomed out
    const gap = 0; // No gaps between slots
    const gridCols = `grid-cols-${Math.min(daysToShow + 1, 15)}`; // Dynamic grid columns

    const filteredTimeSlots = showUnavailableOnly 
      ? TIME_SLOTS.filter(timeSlot => 
          weekDays.some(date => {
            const [hours] = timeSlot.split(':').map(Number);
            return unavailableSlots.some(slot => 
              slot.start.toDateString() === date.toDateString() && 
              slot.start.getHours() === hours
            );
          })
        )
      : TIME_SLOTS;

    return (
      <div 
        ref={calendarRef}
        className="bg-white rounded-3xl shadow-2xl border border-gray-100 overflow-hidden backdrop-blur-sm"
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
      >
        {/* Enhanced Header */}
        <div className="bg-gradient-to-br from-emerald-800 via-emerald-700 to-teal-800 text-white px-0 py-6">
          <div className="grid gap-0" style={{ gridTemplateColumns: `120px repeat(${weekDays.length}, 1fr)` }}>
            <div className="text-sm font-semibold flex items-center text-slate-200 pl-4">
              <Clock className="w-5 h-5 mr-3" />
              Time
            </div>
            {weekDays.map(date => {
              const isExamDate = examDates.some(examDate => 
                examDate.toDateString() === date.toDateString()
              );
              
              // Check if this date is within the current week range AND within exam period
              const { start: weekStart, end: weekEnd } = getCurrentWeekRange();
              const isInCurrentWeekAndExamPeriod = date >= weekStart && date <= weekEnd && 
                                                   date >= examPeriodStart && date <= examPeriodEnd;
              
              return (
                <div key={date.toISOString()} className={`text-center transition-all duration-500 ${
                  isHeaderHighlighted && isInCurrentWeekAndExamPeriod ? 'bg-emerald-500/30 shadow-lg transform scale-105 rounded-lg' : ''
                }`}>
                  <div className={`text-sm font-medium ${
                    isExamDate ? 'text-white' : 'text-slate-400'
                  }`}>
                    {DAYS_OF_WEEK[date.getDay()]}
                  </div>
                  <div className={`text-2xl font-bold ${
                    isExamDate ? 'text-white' : 'text-slate-500'
                  }`}>
                    {date.getDate()}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Enhanced Time slots */}
        <div className="divide-y divide-gray-300">
          {filteredTimeSlots.map(timeSlot => (
            <div key={timeSlot} className="grid px-0 py-0 hover:bg-slate-50/30 transition-all duration-300 group border-r border-gray-300" style={{ gridTemplateColumns: `120px repeat(${weekDays.length}, 1fr)`, gap: `0px` }}>
              <div className="text-sm font-semibold text-gray-600 flex items-center group-hover:text-gray-800 transition-colors border-r border-gray-300 pl-4">
                <div className="w-2 h-2 bg-emerald-500 rounded-full mr-3"></div>
                {timeSlot}
              </div>
              {weekDays.map(date => {
                const isExamDate = examDates.some(examDate => 
                  examDate.toDateString() === date.toDateString()
                );
                const isUnavailable = unavailableSlots.some(slot => {
                  const [hours] = timeSlot.split(':').map(Number);
                  return slot.start.toDateString() === date.toDateString() && 
                         slot.start.getHours() === hours;
                });
                const inDragRange = isInDragRange(date, timeSlot);

                if (!isExamDate && showUnavailableOnly) return null;

                return (
                  <div key={`${date.toISOString()}-${timeSlot}`} className="w-full border-r border-gray-300">
                    {isExamDate ? (
                      <button
                        onMouseDown={() => handleMouseDown(date, timeSlot)}
                        onMouseEnter={() => handleMouseEnter(date, timeSlot)}
                        className={`
                          w-full h-9 rounded-none border-0 transition-all duration-200 
                          flex items-center justify-center cursor-pointer select-none
                          transform hover:scale-110 active:scale-95
                          ${isUnavailable 
                            ? 'bg-red-500 text-white shadow-sm hover:shadow-md' 
                            : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                          }
                          ${inDragRange ? 'ring-2 ring-emerald-400/50 animate-pulse' : ''}
                          ${isDragging ? 'scale-90' : ''}
                        `}
                      >
                        {isUnavailable ? (
                          <X className="w-4 h-4" />
                        ) : (
                          <Check className="w-4 h-4" />
                        )}
                      </button>
                    ) : (
                      <div className="w-full h-9 rounded-none border-0 flex items-center justify-center bg-gray-50/50">
                        <div className="w-2 h-2 bg-gray-300 rounded-full opacity-30"></div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    );
  };



  return (
    <div className="space-y-8 w-full">
      {/* Enhanced Header */}
      <div className="bg-gradient-to-br from-emerald-900 via-emerald-800 to-teal-900 rounded-3xl shadow-2xl p-8 text-white">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center space-x-6">
            <Button 
              variant="outline" 
              onClick={goToPrevious}
              disabled={(() => {
                const prevWeek = new Date(currentDate);
                prevWeek.setDate(currentDate.getDate() - 7);
                return prevWeek < examPeriodStart;
              })()}
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <ChevronLeft className="w-5 h-5" />
              <span>Previous</span>
            </Button>
            <Button 
              variant="outline" 
              onClick={goToToday} 
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <CalendarDays className="w-5 h-5" />
              <span>
                {(() => {
                  const { start, end } = getCurrentWeekRange();
                  return `${start.getMonth() + 1}/${start.getDate()} - ${end.getMonth() + 1}/${end.getDate()}`;
                })()}
              </span>
            </Button>
            <Button 
              variant="outline" 
              onClick={goToNext}
              disabled={(() => {
                const nextWeek = new Date(currentDate);
                nextWeek.setDate(currentDate.getDate() + 7);
                return nextWeek > examPeriodEnd;
              })()}
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <span>Next</span>
              <ChevronRight className="w-5 h-5" />
            </Button>
          </div>
          


          {/* Enhanced Controls */}
          <div className="flex items-center space-x-4">
            {/* Zoom Controls */}
            <div className="flex items-center space-x-2 bg-emerald-500/20 border border-emerald-300/40 rounded-2xl p-2">
              <Button
                variant="ghost"
                onClick={() => setZoomLevel(Math.max(0.5, zoomLevel - 0.5))}
                className="p-2 rounded-xl bg-emerald-400/30 hover:bg-emerald-400/50 text-white"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <span className="text-sm font-semibold text-white w-12 text-center">
                {Math.round(zoomLevel * 100)}%
              </span>
              <Button
                variant="ghost"
                onClick={() => setZoomLevel(Math.min(3, zoomLevel + 0.5))}
                className="p-2 rounded-xl bg-emerald-400/30 hover:bg-emerald-400/50 text-white"
              >
                <Plus className="w-4 h-4" />
              </Button>
            </div>


          </div>
        </div>

        {/* Enhanced Action Bar */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={clearAll} 
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <X className="w-5 h-5" />
              <span>Clear All</span>
            </Button>
            <Button 
              variant="outline" 
              onClick={markAllUnavailable} 
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <Check className="w-5 h-5" />
              <span>Mark All Unavailable</span>
            </Button>
            <Button 
              variant="outline" 
              onClick={resetChanges} 
              className="flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 bg-emerald-500/20 hover:bg-emerald-500/30 text-white shadow-md"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Reset</span>
            </Button>
          </div>

          <div className="flex items-center space-x-6">
            {/* Filter Toggle */}
            <Button
              variant="outline"
              onClick={() => setShowUnavailableOnly(!showUnavailableOnly)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 hover:bg-emerald-500/30 text-white shadow-md ${
                showUnavailableOnly ? 'bg-emerald-500/30' : 'bg-emerald-500/20'
              }`}
            >
              {showUnavailableOnly ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              <span>{showUnavailableOnly ? 'Show All' : 'Show Unavailable Only'}</span>
            </Button>

            {/* Selection Mode */}
            <Button
              variant="outline"
              onClick={() => setSelectionMode(selectionMode === 'single' ? 'multi' : 'single')}
              className={`flex items-center space-x-2 px-6 py-3 rounded-2xl border-emerald-300/60 hover:bg-emerald-500/30 text-white shadow-md ${
                selectionMode === 'multi' ? 'bg-emerald-500/30' : 'bg-emerald-500/20'
              }`}
            >
              {selectionMode === 'multi' ? <Move className="w-5 h-5" /> : <MousePointer className="w-5 h-5" />}
              <span>{selectionMode === 'multi' ? 'Multi-Select' : 'Single-Select'}</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Calendar View */}
      <div>
        {renderGridView()}
      </div>

      {/* Unavailable Slots List */}
      {unavailableSlots.length > 0 && (
        <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-6">
          <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center">
            <X className="w-5 h-5 mr-2 text-red-500" />
            Selected Unavailable Times
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {(() => {
              // Group consecutive slots by date and time
              const groupedSlots = [];
              const sortedSlots = [...unavailableSlots].sort((a, b) => 
                a.start.getTime() - b.start.getTime()
              );
              
              let currentGroup = null;
              
              for (const slot of sortedSlots) {
                const slotDate = slot.start.toDateString();
                const slotHour = slot.start.getHours();
                
                if (currentGroup && 
                    currentGroup.date === slotDate && 
                    currentGroup.endHour === slotHour) {
                  // Extend current group
                  currentGroup.endHour = slot.end.getHours();
                  currentGroup.endTime = slot.end;
                  currentGroup.slots.push(slot);
                } else {
                  // Start new group
                  currentGroup = {
                    date: slotDate,
                    startTime: slot.start,
                    endTime: slot.end,
                    startHour: slotHour,
                    endHour: slot.end.getHours(),
                    slots: [slot]
                  };
                  groupedSlots.push(currentGroup);
                }
              }
              
              return groupedSlots.map((group, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between bg-red-50 border border-red-200 rounded-lg px-4 py-3 hover:bg-red-100 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        {group.startTime.toLocaleDateString('en-US', { 
                          weekday: 'short', 
                          month: 'short', 
                          day: 'numeric' 
                        })}
                      </div>
                      <div className="text-xs text-gray-600">
                        {group.startTime.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })} - {group.endTime.toLocaleTimeString('en-US', { 
                          hour: 'numeric', 
                          minute: '2-digit',
                          hour12: true 
                        })}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      // Remove all slots in this group by filtering them out
                      setUnavailableSlots(prevSlots => 
                        prevSlots.filter(slot => 
                          !group.slots.some(groupSlot => 
                            groupSlot.start.getTime() === slot.start.getTime() &&
                            groupSlot.end.getTime() === slot.end.getTime()
                          )
                        )
                      );
                
                    }}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ));
            })()}
          </div>
        </div>
      )}

      {/* Enhanced Summary */}
      <div className="bg-white rounded-3xl shadow-2xl border border-gray-100 p-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-8">
            <div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">Summary</h3>
              <div className="text-gray-600">
                {unavailableHours === 0 ? (
                  <p className="text-lg">No unavailability slots selected yet.</p>
                ) : (
                  <p className="text-lg">{unavailableHours} of {totalHours} hours marked as unavailable</p>
                )}
              </div>
            </div>

          </div>
                     <div className="text-right">
             <div className="text-5xl font-bold text-emerald-600">{unavailableHours}</div>
            <div className="text-sm text-gray-500 font-medium">unavailable hours</div>
            <div className="text-xs text-gray-400 mt-1">
              {Math.round((unavailableHours / totalHours) * 100)}% of total
            </div>
          </div>
        </div>
      </div>

      {/* Reason Modal */}
      {showReasonModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-96">
            <h3 className="text-lg font-semibold mb-4">Add Unavailability Reason</h3>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Optional reason for unavailability..."
              className="w-full p-2 border rounded-lg mb-4 h-24 resize-none"
            />
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setShowReasonModal(false)}>
                Cancel
              </Button>
              <Button onClick={addUnavailableSlot}>
                Add
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 