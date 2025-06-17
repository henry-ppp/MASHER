'use client';

import React, { useState } from 'react';
import Calendar from './Calendar';
import EventInfoSidebar from './EventInfoSidebar';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

export const CalendarWithEvents: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents(prev => [...prev, newEvent]);
  };

  const handleDeleteEvent = (eventToDelete: CalendarEvent) => {
    setEvents(prev => prev.filter(event => event.id !== eventToDelete.id));
    // Clear selected event if it was deleted
    if (selectedEvent?.id === eventToDelete.id) {
      setSelectedEvent(null);
    }
  };

  const handleEventClick = (event: CalendarEvent | null) => {
    setSelectedEvent(event);
  };

  return (
    <div className="flex gap-6 p-6">
      {/* Calendar Component */}
      <div className="flex-1">
        <Calendar 
          events={events}
          onEventClick={handleEventClick}
          onDeleteEvent={handleDeleteEvent}
        />
      </div>
      
      {/* EventInfoSidebar Component */}
      <div className="flex-shrink-0">
        <EventInfoSidebar
          events={events}
          onAddEvent={handleAddEvent}
          onDeleteEvent={handleDeleteEvent}
          onEventClick={handleEventClick}
          selectedEvent={selectedEvent}
        />
      </div>
    </div>
  );
};

export default CalendarWithEvents; 