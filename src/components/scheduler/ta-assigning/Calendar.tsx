'use client';

import React from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  SlotInfo,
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
}

// Custom header for week view: only show weekday abbreviations
const CustomWeekHeader = ({ date }: { date: Date }) => {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  return (
    <span className="block text-center font-semibold text-gray-700">{weekday}</span>
  );
};

// Only show Monday to Friday columns in week view
const visibleDays = [1, 2, 3, 4, 5]; // 0=Sunday, 1=Monday, ..., 6=Saturday

export default function Calendar({
  events = [],
  onEventClick,
  onAddEvent,
}: {
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onAddEvent?: (event: CalendarEvent) => void;
}) {
  // Set the start of the week to Monday
  const weekStart = (date: Date) => {
    const d = new Date(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    return d;
  };

  // Only show Monday to Friday columns in week view
  const getWeekdays = (date: Date) => {
    const start = weekStart(date);
    return Array.from({ length: 5 }, (_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return d;
    });
  };

  return (
    <div className="h-[600px] w-full">
      <BigCalendar
        localizer={localizer}
        events={events}
        startAccessor="start"
        endAccessor="end"
        view="week"
        views={['week']}
        onView={() => {}}
        date={weekStart(new Date())}
        onNavigate={() => {}}
        min={new Date(1970, 1, 1, 8, 0)}
        max={new Date(1970, 1, 1, 21, 0)}
        onSelectEvent={(event) => {
          if (onEventClick) {
            onEventClick(event as CalendarEvent);
          }
        }}
        onSelectSlot={(slotInfo: SlotInfo) => {
          if (onAddEvent) {
            const { start, end } = slotInfo;
            const newEvent: CalendarEvent = {
              id: Date.now().toString(),
              title: 'New Event',
              start,
              end,
            };
            onAddEvent(newEvent);
          }
        }}
        selectable={true}
        components={{
          header: CustomWeekHeader,
        }}
        daysOfWeek={visibleDays}
        popup={true}
        step={60}
        timeslots={1}
        range={getWeekdays}
        toolbar={false}
        titleAccessor={() => ''}
      />
    </div>
  );
}