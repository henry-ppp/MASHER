'use client';

import React from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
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
  onDeleteEvent,
}: {
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onAddEvent?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
}) {
  // Set the start and end of the week to Monday and Friday
  const weekStart = (date: Date) => {
    const d = new Date(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    return d;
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
        range={(date) => {
          // Only show Monday to Friday
          const start = weekStart(date);
          const days = [];
          for (let i = 0; i < 5; i++) {
            const d = new Date(start);
            d.setDate(start.getDate() + i);
            days.push(d);
          }
          return days;
        }}
        toolbar={false}
        titleAccessor={() => ''}
      />
    </div>
  );
}