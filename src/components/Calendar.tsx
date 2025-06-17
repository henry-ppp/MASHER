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
    <div className="flex justify-between space-x-4 px-4 py-3 mb-4 bg-white border-b border-gray-200 rounded-t-lg">
      {/* Today button */} 
      <span
        onClick={goToToday}
        className=" justify-start px-4 py-2 text-sm font-medium bg-gray-100 border border-gray-200 text-gray-700 hover:bg-gray-200 rounded-2xl"
      >
        Today
      </span>
      {/* Spacer to push view buttons to the right
      <div className="flex-grow"></div> */}
      <div className="flex absolute left-1/2 -translate-x-1/2 text-center items-center space-x-2">
        {/* This it the middle section that should be centered to the whole div */}
        
        {/* Left arrow */} 
        <div
          onClick={goToBack}
          className="text-gray-500 hover:text-blue-500 text-2xl"
        >
          &lt;
        </div>
        
        {/* Label (Month/Year) */} 
        <div className="w-40 text-lg font-semibold text-gray-800 text-center">
          {toolbar.label}
        </div>
        
        {/* Right arrow */} 
        <div
          onClick={goToNext}
          className=" text-gray-500 hover:text-blue-500 text-2xl"
        >
          &gt;
        </div>
      </div>
      {/* View buttons */} 
      <div className="flex">
        <span
          onClick={() => toolbar.onView('day')}
          className={`px-4 py-2 text-sm font-medium rounded-l-2xl border ${toolbar.view === 'day' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200'}`}
        >
          Day
        </span>
        <span
          onClick={() => toolbar.onView('week')}
          className={`px-4 py-2 text-sm font-medium border-t border-b ${toolbar.view === 'week' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200 border-l-0'}`}
        >
          Week
        </span>
        <span
          onClick={() => toolbar.onView('month')}
          className={`px-4 py-2 text-sm font-medium rounded-r-2xl border ${toolbar.view === 'month' ? 'bg-blue-500 text-white border-blue-500' : 'bg-gray-100 border-gray-200 text-gray-700 hover:bg-gray-200 border-l-0'}`}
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
