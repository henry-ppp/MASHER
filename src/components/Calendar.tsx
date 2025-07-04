'use client';

import React, { useState } from 'react';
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
// import '../styles/calendar.css';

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
}

// Custom Event Component
const CustomEvent = ({ event }: { event: CalendarEvent }) => {
  return (
    <div className="w-full h-full">
      <span className="block w-full h-full truncate px-1">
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
        <div className="text-lg font-semibold text-gray-800 truncate px-2">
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
            onClick={() => toolbar.onView('week')}
            className={`px-3 sm:px-4 py-2 text-sm font-medium rounded-xl cursor-pointer transition-all ${
              toolbar.view === 'week' 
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
  onEventDrop
}: { 
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
  onAddEvent?: (event: CalendarEvent) => void;
  onSlotSelect?: (start: Date, end: Date) => void;
  onEventDrop?: (event: CalendarEvent, start: Date, end: Date) => void;
}) {
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  const handleDeleteEvent = (eventToDelete: CalendarEvent) => {
    if (onDeleteEvent) {
      onDeleteEvent(eventToDelete);
    }
  };

  // Event prop getter for styling temporary events
  const eventPropGetter = (event: CalendarEvent) => {
    if (event.isTemporary) {
      return {
        className: 'temporary-event',
        style: {
          backgroundColor: '#f3f4f6',
          border: '1px solid #d1d5db',
          color: '#6b7280',
          fontStyle: 'italic'
        }
      };
    }
    return {};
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

  // Handle event resize (changing event duration)
  const handleEventResize = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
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
  };

  // Handle slot selection (creating new events by dragging)
  const handleSelectSlot = (slotInfo: SlotInfo) => {
    const { start, end } = slotInfo;
    
    if (onSlotSelect) {
      // Instead of creating an event immediately, call the callback
      onSlotSelect(start, end);
    }
  };

  // Add delete handler to events
  const eventsWithDeleteHandler = initialEvents.map(event => ({
    ...event,
    onDelete: handleDeleteEvent,
  }));

  return (
    <div className="h-[600px] w-full">
      <BigCalendar
        localizer={localizer}
        events={eventsWithDeleteHandler}
        startAccessor="start"
        endAccessor="end"
        view={view}
        onView={setView}
        date={date}
        onNavigate={setDate}
        onSelectEvent={(event) => {
          if (onEventClick) {
            onEventClick(event as CalendarEvent);
          }
        }}
        onSelectSlot={handleSelectSlot}
        selectable={true}
        components={{
          toolbar: CustomToolbar,
          event: CustomEvent,
        }}
        eventPropGetter={eventPropGetter}
        // Enable drag and drop features
        popup={true}
        // Default event duration (1 hour)
        step={60}
        timeslots={1}
      />
    </div>
  );
}