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
  const [isAddingFromSlot, setIsAddingFromSlot] = useState(false);
  const [slotDates, setSlotDates] = useState<{ start: Date; end: Date } | null>(null);

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents(prev => [...prev, newEvent]);
    setIsAddingFromSlot(false);
    setSlotDates(null);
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
    setIsAddingFromSlot(false);
    setSlotDates(null);
  };

  const handleSlotSelect = (start: Date, end: Date) => {
    setSlotDates({ start, end });
    setIsAddingFromSlot(true);
    setSelectedEvent(null);
  };

  const handleCancelAdd = () => {
    setIsAddingFromSlot(false);
    setSlotDates(null);
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 p-4 lg:p-6 min-h-screen">
      {/* Calendar Component - Full width on mobile, flex-1 on desktop */}
      <div className="flex-1 min-w-0">
        <Calendar 
          events={events}
          onEventClick={handleEventClick}
          onDeleteEvent={handleDeleteEvent}
          onAddEvent={handleAddEvent}
          onSlotSelect={handleSlotSelect}
        />
      </div>
      
      {/* EventInfoSidebar Component - Full width on mobile, fixed width on desktop */}
      <div className="w-full lg:w-96 lg:flex-shrink-0">
        <EventInfoSidebar
          events={events}
          onAddEvent={handleAddEvent}
          onDeleteEvent={handleDeleteEvent}
          onEventClick={handleEventClick}
          selectedEvent={selectedEvent}
          isAddingFromSlot={isAddingFromSlot}
          slotDates={slotDates}
          onCancelAdd={handleCancelAdd}
        />
      </div>
    </div>
  );
};

export default CalendarWithEvents; 