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
    <div className="flex relative justify-between space-x-4 px-4 py-3 mb-4 bg-white  rounded-t-lg">
      {/* Today button */} 
      <span
        onClick={goToToday}
        className=" justify-start px-4 py-2 text-sm font-medium bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 rounded-2xl cursor-pointer"
      >
        Today
      </span>
      
      <div className="flex absolute left-1/2 -translate-x-1/2 text-center items-center space-x-2">
        {/* This it the middle section that should be centered to the whole div */}
        
        {/* Left arrow */} 
        <div
          onClick={goToBack}
          className="text-gray-500 hover:text-blue-500 text-2xl cursor-pointer"
        >
          &lt;
        </div>
        
        {/* Label (Month/Year) */} 
        <div className="w-48 text-lg font-semibold text-gray-800 text-center">
          {toolbar.label}
        </div>
        
        {/* Right arrow */} 
        <div
          onClick={goToNext}
          className=" text-gray-500 hover:text-blue-500 text-2xl cursor-pointer"
        >
          &gt;
        </div>
      </div>
      {/* View buttons */} 
      <div className="flex">
        <span
          onClick={() => toolbar.onView('day')}
          className={`px-4 py-2 text-sm font-medium rounded-l-2xl border cursor-pointer ${toolbar.view === 'day' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'}`}
        >
          Day
        </span>
        <span
          onClick={() => toolbar.onView('week')}
          className={`px-4 py-2 text-sm font-medium border-t border-b cursor-pointer ${toolbar.view === 'week' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200 border-l-0'}`}
        >
          Week
        </span>
        <span
          onClick={() => toolbar.onView('month')}
          className={`px-4 py-2 text-sm font-medium rounded-r-2xl border cursor-pointer ${toolbar.view === 'month' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200 border-l-0'}`}
        >
          Month
        </span>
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
