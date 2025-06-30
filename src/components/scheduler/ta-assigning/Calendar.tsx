'use client';

import React, { useState } from 'react';
import {
  Calendar as BigCalendar,
  dateFnsLocalizer,
  View,
  Event,
  SlotInfo,
} from 'react-big-calendar';
import { format, parse, startOfWeek, getDay } from 'date-fns';
import 'react-big-calendar/lib/css/react-big-calendar.css';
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
}

// Custom Event Component
const CustomEvent = ({ event }: { event: CalendarEvent }) => {
  return (
    <div className="w-full h-full">
      <span className="block w-full h-full truncate px-1">{event.title}</span>
    </div>
  );
};

// Custom header for week view: only show weekday abbreviations
const CustomWeekHeader = ({ label, date }: { label: string; date: Date }) => {
  const weekday = date.toLocaleDateString('en-US', { weekday: 'short' });
  return (
    <span className="block text-center font-semibold text-gray-700">{weekday}</span>
  );
};

// Only show Monday to Friday columns in week view
const visibleDays = [1, 2, 3, 4, 5]; // 0=Sunday, 1=Monday, ..., 6=Saturday

export default function Calendar({ 
  events: initialEvents = [], 
  onEventClick,
  onDeleteEvent,
  onAddEvent
}: { 
  events?: CalendarEvent[];
  onEventClick?: (event: CalendarEvent) => void;
  onDeleteEvent?: (event: CalendarEvent) => void;
  onAddEvent?: (event: CalendarEvent) => void;
}) {
  const [view, setView] = useState<View>('week');
  const [date, setDate] = useState(new Date());

  const handleDeleteEvent = (eventToDelete: CalendarEvent) => {
    if (onDeleteEvent) {
      onDeleteEvent(eventToDelete);
    }
  };

  // Handle event drop (moving existing events)
  const handleEventDrop = ({ event, start, end }: { event: CalendarEvent; start: Date; end: Date }) => {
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
    
    // Create a default event
    const newEvent: CalendarEvent = {
      id: Date.now().toString(),
      title: 'New Event',
      start,
      end,
    };
    
    if (onAddEvent) {
      onAddEvent(newEvent);
    }
  };

  // Set the start and end of the week to Monday and Friday
  const weekStart = (date: Date) => {
    const d = new Date(date);
    d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // Monday
    return d;
  };
  const weekEnd = (date: Date) => {
    const d = new Date(date);
    d.setDate(d.getDate() + (5 - ((d.getDay() + 6) % 7))); // Friday
    return d;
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
        views={['week']}
        onView={() => {}} // disables view switching
        date={date}
        onNavigate={setDate}
        min={new Date(1970, 1, 1, 8, 0)}
        max={new Date(1970, 1, 1, 21, 0)}
        onSelectEvent={(event) => {
          if (onEventClick) {
            onEventClick(event as CalendarEvent);
          }
        }}
        onSelectSlot={handleSelectSlot}
        selectable={true}
        components={{
          event: CustomEvent,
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
      />
    </div>
  );
}