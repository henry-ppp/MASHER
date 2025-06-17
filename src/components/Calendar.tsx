'use client';

import React, { useState } from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
  ToolbarProps,
  Event,
} from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import 'react-big-calendar/lib/css/react-big-calendar.css';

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
}

// Custom Event Component with Delete Button
const CustomEvent = ({ event }: { event: CalendarEvent }) => {
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    // We'll handle the delete through the parent component
    if (event.onDelete) {
      event.onDelete(event);
    }
  };

  return (
    <div className="flex items-center justify-between w-full h-full">
      <span className="flex-1 truncate">{event.title}</span>
      <button
        onClick={handleDelete}
        aria-label={`Delete ${event.title}`}
        className="ml-2 text-red-500 hover:text-red-700 text-xs font-bold"
        title="Delete event"
      >
        ×
      </button>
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
      {/* Today button - Full width on mobile, auto width on desktop */}
      <button
        onClick={goToToday}
        className="w-full sm:w-auto justify-center sm:justify-start px-4 py-2 text-sm font-medium bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 rounded-2xl cursor-pointer transition-colors"
      >
        Today
      </button>
      
      {/* Navigation section - Centered and responsive */}
      <div className="flex justify-center items-center space-x-2 order-first sm:order-none">
        {/* Left arrow - Better touch target */}
        <button
          onClick={goToBack}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-blue-500 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
          aria-label="Previous month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        
        {/* Label (Month/Year) - Responsive width */}
        <div className="min-w-0 flex-1 text-center">
          <div className="text-lg font-semibold text-gray-800 truncate px-2">
            {toolbar.label}
          </div>
        </div>
        
        {/* Right arrow - Better touch target */}
        <button
          onClick={goToNext}
          className="flex items-center justify-center w-10 h-10 text-gray-500 hover:text-blue-500 hover:bg-gray-100 rounded-full cursor-pointer transition-colors"
          aria-label="Next month"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
      
      {/* View buttons - Responsive layout */}
      <div className="flex w-full sm:w-auto justify-center sm:justify-end">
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
  onDeleteEvent
}: { 
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
}) {
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  const handleDeleteEvent = (eventToDelete: CalendarEvent) => {
    if (onDeleteEvent) {
      onDeleteEvent(eventToDelete);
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
        components={{
          toolbar: CustomToolbar,
          event: CustomEvent,
        }}
      />
    </div>
  );
}
