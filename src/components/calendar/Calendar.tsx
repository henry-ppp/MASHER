'use client';

import React, { useState, useEffect } from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
  ToolbarProps,
  Event,
  SlotInfo,
} from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import 'react-big-calendar/lib/css/react-big-calendar.css';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';
import TAList from './TAList';

const locales = {
  'en-US': require('date-fns/locale/en-US'),
};

const localizer = dateFnsLocalizer({
  format,
  parse,
  startOfWeek,
  getDay,
  locales,
});

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
  isTemporary?: boolean;
  onTADrop?: (eventId: string, taId: string) => void;
  isCourseMeeting?: boolean; // Added for course meetings
  offeringId?: string; // Added for course meetings
}

// Custom Event Component
const CustomEvent = ({ event, onTADrop }: { event: CalendarEvent, onTADrop?: (eventId: string, taId: string) => void }) => {
  const [isDragOver, setIsDragOver] = useState(false);
  return (
    <div
      className={`w-full h-full rounded transition-colors overflow-visible ${isDragOver ? 'bg-blue-100 border border-blue-400' : ''}`}
      onDragOver={e => {
        e.preventDefault();
        setIsDragOver(true);
      }}
      onDragLeave={() => setIsDragOver(false)}
      onDrop={e => {
        setIsDragOver(false);
        const taId = e.dataTransfer.getData('text/plain');
        if (taId && event.id && onTADrop) {
          onTADrop(event.id, taId);
        }
      }}
    >
      <span className="block w-full h-full px-1 whitespace-pre-line break-words">
        {event.title}
      </span>
    </div>
  );
};

// Custom toolbar component using Tailwind CSS
const CustomToolbar = (toolbar: ToolbarProps) => {
  const goToToday = () => {
    toolbar.onNavigate('TODAY');
  };
  const goToBack = () => {
    toolbar.onNavigate('PREV');
  };
  const goToNext = () => {
    toolbar.onNavigate('NEXT');
  };

  return (
    <div className="flex flex-col sm:flex-row justify-between space-y-3 sm:space-y-0 sm:space-x-4 px-4 py-3 mb-4 bg-white rounded-t-lg">
      {/* Navigation group - Today button and arrows */}
      <div className="flex w-full sm:w-auto justify-center sm:justfify-start items-center space-x-2 order-first sm:order-none">
        {/* Today button */}
        <button
          onClick={goToToday}
          className="px-4 py-2 text-sm font-medium bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 rounded-2xl cursor-pointer transition-colors"
        >
          Today
        </button>
        
        {/* Left arrow */}
        <button
          onClick={goToBack}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-blue-500 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
          aria-label="Previous month"
        >
          <ChevronLeftIcon className="w-5 h-5" />
        </button>
        
        {/* Right arrow */}
        <button
          onClick={goToNext}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-blue-500 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
          aria-label="Next month"
        >
          <ChevronRightIcon className="w-5 h-5" />
        </button>
      </div>
      
      {/* Month/Year label - Centered */}
      <div className="flex justify-center items-center order-2 sm:order-none">
        <div className="text-sm font-semibold text-gray-800 truncate px-2">
          {toolbar.label}
        </div>
      </div>
      
      {/* View buttons - Right side */}
      <div className="flex w-full sm:w-auto justify-center sm:justify-end order-3 sm:order-none">
        <div className="flex bg-gray-100 rounded-2xl p-1">
          <button
            onClick={() => toolbar.onView('day')}
            className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-xl cursor-pointer transition-all ${
              toolbar.view === 'day' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Day
          </button>
          <button
            onClick={() => toolbar.onView('work_week')}
            className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-xl cursor-pointer transition-all ${
              toolbar.view === 'work_week' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Week
          </button>
          <button
            onClick={() => toolbar.onView('month')}
            className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-xl cursor-pointer transition-all ${
              toolbar.view === 'month' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-700 hover:text-gray-900'
            }`}
          >
            Month
          </button>
        </div>
      </div>
    </div>
  );
};

export default function Calendar({ 
  events: initialEvents = [], 
  onEventClick,
  onDeleteEvent,
  onAddEvent,
  onSlotSelect,
  onEventDrop,
  onTADrop,
  courseId,
  onDateRangeChange,
  selectedEventId,
  date: controlledDate,
  collapsed = false
}: { 
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
  onAddEvent?: (event: CalendarEvent) => void;
  onSlotSelect?: (start: Date, end: Date) => void;
  onEventDrop?: (event: CalendarEvent, start: Date, end: Date) => void;
  onTADrop?: (eventId: string, taId: string) => void;
  courseId?: string | null;
  onDateRangeChange?: (start: Date, end: Date) => void;
  selectedEventId?: string | null;
  date?: Date;
  collapsed?: boolean;
}) {
  const [view, setView] = useState<View>('work_week');
  const [date, setDate] = useState<Date>(controlledDate || new Date());
  const [isClearingSelection, setIsClearingSelection] = useState(false);

  // Keep local date in sync with controlledDate
  useEffect(() => {
    console.log('🔄 CALENDAR DATE SYNC CHECK:', {
      controlledDate: controlledDate ? controlledDate.toISOString() : 'null',
      localDate: date.toISOString(),
      datesEqual: controlledDate && controlledDate.getTime() === date.getTime(),
      willUpdate: controlledDate && controlledDate.getTime() !== date.getTime(),
      controlledDateExists: !!controlledDate,
      localDateExists: !!date
    });
    
    if (controlledDate && controlledDate.getTime() !== date.getTime()) {
      console.log('🎯 UPDATING CALENDAR DATE FROM:', date.toISOString(), 'TO:', controlledDate.toISOString());
      setDate(controlledDate);
    } else {
      console.log('⏭️ No date update needed - dates are equal or no controlledDate');
    }
  }, [controlledDate]);

  // Handle background click to clear selection
  const handleBackgroundClick = (e: React.MouseEvent) => {
    // Check if we clicked on an event or event-related element
    const target = e.target as HTMLElement;
    const isEventClick = target.closest('.rbc-event') || 
                        target.closest('.rbc-event-content') ||
                        target.closest('.rbc-event-label') ||
                        target.classList.contains('rbc-event') ||
                        target.classList.contains('rbc-event-content') ||
                        target.classList.contains('rbc-event-label');
    
    // Check if we clicked on calendar background areas (day cells, time slots, etc.)
    const isCalendarBackground = target.closest('.rbc-day-bg') ||
                                target.closest('.rbc-time-slot') ||
                                target.closest('.rbc-time-header') ||
                                target.closest('.rbc-month-view') ||
                                target.closest('.rbc-time-view') ||
                                target.closest('.rbc-day-view');
    
    // Only clear selection if clicking on the calendar background (not on events)
    if (!isEventClick && isCalendarBackground && selectedEventId && onEventClick) {
      setIsClearingSelection(true);
      onEventClick(null as any); // Clear selection
      // Reset the flag after a short delay
      setTimeout(() => setIsClearingSelection(false), 100);
    }
  };

  // Calculate date range based on current view and date
  const calculateDateRange = (currentDate: Date, currentView: View) => {
    let start: Date, end: Date;
    
    switch (currentView) {
      case 'day':
        start = new Date(currentDate);
        start.setHours(0, 0, 0, 0);
        end = new Date(currentDate);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
    case 'work_week':
        const weekStart = startOfWeek(currentDate, { weekStartsOn: 1 }); // Monday
        start = new Date(weekStart);
        end = new Date(weekStart);
        end.setDate(end.getDate() + 6);
        end.setHours(23, 59, 59, 999);
        break;
      case 'month':
      default:
        start = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
        end = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
        end.setHours(23, 59, 59, 999);
        break;
    }
    
    return { start, end };
  };

  // Notify parent of date range changes
  useEffect(() => {
    if (onDateRangeChange) {
      const { start, end } = calculateDateRange(date, view);
      onDateRangeChange(start, end);
    }
  }, [date, view, onDateRangeChange]);

  const handleDeleteEvent = (eventToDelete: CalendarEvent) => {
    if (onDeleteEvent) {
      onDeleteEvent(eventToDelete);
    }
  };

  // Event prop getter for styling temporary events and course meetings
  const eventPropGetter = (event: CalendarEvent) => {
    // For course meetings, check offeringId; for regular events, check id
    const isSelected = selectedEventId && (
      event.isCourseMeeting 
        ? event.offeringId === selectedEventId
        : event.id === selectedEventId
    );
    const isDimmed = selectedEventId && !isSelected;
    
    let baseStyle: React.CSSProperties = {};
    
    if (event.isTemporary) {
      baseStyle = {
        backgroundColor: '#f3f4f6',
        border: '1px solid #d1d5db',
        color: '#6b7280',
        fontStyle: 'italic'
      };
    } else if (event.isCourseMeeting) {
      baseStyle = {
        backgroundColor: '#dbeafe',
        border: '1px solid #3b82f6',
        color: '#1e40af',
        fontWeight: '500'
      };
    } else {
      baseStyle = {
        backgroundColor: '#3b82f6',
        border: '1px solid #2563eb',
        color: '#ffffff'
      };
    }
    
    // Apply highlighting or dimming
    if (isSelected) {
      // Special styling for selected temporary events
      if (event.isTemporary) {
        return {
          className: 'selected-event temporary-event',
          style: {
            backgroundColor: '#10b981', // Green highlight
            border: '2px solid #059669',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            transform: 'scale(1.02)',
            zIndex: 10,
            color: '#ffffff',
            fontStyle: 'normal'
          }
        };
      }
      
      return {
        className: 'selected-event',
        style: {
          ...baseStyle,
          backgroundColor: '#10b981', // Green highlight
          border: '2px solid #059669',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
          transform: 'scale(1.02)',
          zIndex: 10
        }
      };
    } else if (isDimmed) {
      return {
        className: 'dimmed-event',
        style: {
          ...baseStyle,
          opacity: 0.3,
          filter: 'grayscale(50%)',
          backgroundColor: baseStyle.backgroundColor ? `${baseStyle.backgroundColor}40` : '#e5e7eb',
          color: '#6b7280'
        }
      };
    }
    
    return {
      className: event.isTemporary ? 'temporary-event' : event.isCourseMeeting ? 'course-meeting-event' : 'regular-event',
      style: baseStyle
    };
  };

  // Handle event drop (moving existing events)
  const handleEventDrop = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
    if (onEventDrop) {
      onEventDrop(event, start, end);
    } else {
      // Fallback to old behavior
      const updatedEvent = {
        ...event,
        start,
        end,
      };
      
      // Remove the old event and add the updated one
      if (onDeleteEvent && onAddEvent) {
        onDeleteEvent(event);
        onAddEvent(updatedEvent);
      }
    }
  };

  // Handle slot selection (creating new events by dragging)
  const handleSelectSlot = (slotInfo: SlotInfo) => {
    const { start, end } = slotInfo;
    
    // Don't create new events if we're in the process of clearing a selection
    if (isClearingSelection) {
      return;
    }
    
    if (onSlotSelect) {
      onSlotSelect(start, end);
    }
  };

  // Add delete handler to events
  const eventsWithDeleteHandler = initialEvents
    .map(event => ({
      ...event,
      onDelete: handleDeleteEvent,
    }))
    .reverse();

  // Set min and max time for calendar grid
  const minTime = new Date(1970, 0, 1, 6, 0, 0); // 6:00 AM

  // Use 24-hour time for gutters and event ranges
  const formats = {
    timeGutterFormat: (date: Date, _culture: any, localizer: any) => localizer.format(date, 'HH:mm', _culture),
    agendaTimeFormat: (date: Date, _culture: any, localizer: any) => localizer.format(date, 'HH:mm', _culture),
    eventTimeRangeFormat: ({ start, end }: { start: Date; end: Date }, _culture: any, localizer: any) =>
      `${localizer.format(start, 'HH:mm', _culture)} – ${localizer.format(end, 'HH:mm', _culture)}`,
  };

  return (
    <div className={collapsed ? 'w-0 min-w-0 max-w-0 transition-all duration-500 overflow-hidden relative' : 'w-full flex flex-col h-[600px] min-h-[80vh] transition-all duration-500 relative'}>
      {/* Only render calendar content if not collapsed */}
      <div className={collapsed ? 'hidden' : 'flex-1 min-h-0'} onClick={handleBackgroundClick}>
        <BigCalendar
          localizer={localizer}
          events={eventsWithDeleteHandler}
          startAccessor="start"
          endAccessor="end"
          views={['day','work_week','month']}
          view={view}
          onView={setView}
          date={date}
          onNavigate={setDate}
          onSelectEvent={(event) => {
            if (onEventClick && !(event as CalendarEvent).isTemporary) {
              onEventClick(event as CalendarEvent);
            }
          }}
          onSelectSlot={handleSelectSlot}
          selectable={true}
          components={{
            toolbar: CustomToolbar,
            event: (props) => <CustomEvent {...props} onTADrop={onTADrop} />,
          }}
          formats={formats}
          eventPropGetter={eventPropGetter}
          popup={true}
          step={60}
          timeslots={1}
          min={minTime}
        />
      </div>
      {/* {!collapsed && <TAList courseId={courseId} />} */}
    </div>
  );
}