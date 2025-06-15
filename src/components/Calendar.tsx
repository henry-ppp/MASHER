'use client';

import React, { useState } from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
  ToolbarProps,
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
  title: string;
  start: Date;
  end: Date;
}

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
    <div className="rbc-toolbar flex items-center space-x-4 px-4 py-3 mb-4 bg-white border-b border-gray-200 rounded-t-lg">
      {/* Today button */} 
      <span
        onClick={goToToday}
        className="rbc-today-button justify-start rounded px-4 py-2 text-sm font-medium bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200"
      >
        Today
      </span>
      <div className="flex-grow text-center items-center space-x-2">
        {/* Left arrow */} 
        <span
          onClick={goToBack}
          className="rbc-navigate-button text-gray-500 hover:text-blue-500 text-2xl"
        >
          &lt;
        </span>
        
        {/* Label (Month/Year) */} 
        <span className="rbc-toolbar-label text-lg font-semibold text-gray-800 flex-grow text-center">
          {toolbar.label}
        </span>
        
        {/* Right arrow */} 
        <span
          onClick={goToNext}
          className="rbc-navigate-button text-gray-500 hover:text-blue-500 text-2xl"
        >
          &gt;
        </span>
      </div>
      {/* View buttons */} 
      <div className="rbc-btn-group flex justify-end space-x-2">
        <span
          onClick={() => toolbar.onView('day')}
          className={`rounded px-4 py-2 text-sm font-medium ${toolbar.view === 'day' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border border-gray-200 text-gray-700'}`}
        >
          Day
        </span>
        <span
          onClick={() => toolbar.onView('week')}
          className={`rounded px-4 py-2 text-sm font-medium ${toolbar.view === 'week' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border border-gray-200 text-gray-700'}`}
        >
          Week
        </span>
        <span
          onClick={() => toolbar.onView('month')}
          className={`rounded px-4 py-2 text-sm font-medium ${toolbar.view === 'month' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border border-gray-200 text-gray-700'}`}
        >
          Month
        </span>
      </div>
    </div>
  );
};

export default function Calendar({ events = [] }: { events?: CalendarEvent[] }) {
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  return (
    <div className="h-[600px] w-full">
      <BigCalendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        view={view}
        onView={setView}
        date={date}
        onNavigate={setDate}
        components={{
          toolbar: CustomToolbar,
        }}
      />
    </div>
  );
}
