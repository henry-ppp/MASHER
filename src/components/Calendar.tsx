'use client';

import React from 'react';
import { useState } from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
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

interface Event {
  title: string;
  start: Date;
  end: Date;
}

interface CalendarProps {
  events?: Event[];
}

export default function Calendar({ events = [] }: CalendarProps) {
  const [view, setView] = useState<View>('month');
  const [date, setDate] = useState(new Date());

  return (
    <div className="h-[600px] w-full" role="application">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex gap-2">
          <button
            onClick={() => setView('month')}
            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            Month
          </button>
          <button
            onClick={() => setView('week')}
            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            Week
          </button>
          <button
            onClick={() => setView('day')}
            className="rounded bg-blue-500 px-4 py-2 text-white hover:bg-blue-600"
          >
            Day
          </button>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setDate(new Date())}
            className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
            aria-label="Today"
          >
            Today
          </button>
          <button
            onClick={() => {
              const newDate = new Date(date);
              newDate.setDate(date.getDate() - 1);
              setDate(newDate);
            }}
            className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
            aria-label="Previous"
          >
            Previous
          </button>
          <button
            onClick={() => {
              const newDate = new Date(date);
              newDate.setDate(date.getDate() + 1);
              setDate(newDate);
            }}
            className="rounded bg-gray-500 px-4 py-2 text-white hover:bg-gray-600"
            aria-label="Next"
          >
            Next
          </button>
        </div>
      </div>
      <BigCalendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        view={view}
        onView={setView}
        date={date}
        onNavigate={setDate}
        style={{ height: '100%' }}
      />
    </div>
  );
}
