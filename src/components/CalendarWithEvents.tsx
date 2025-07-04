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
  isTemporary?: boolean;
  assignedTAs?: string[];
}

export const CalendarWithEvents: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | null>(null);
  const [isAddingFromSlot, setIsAddingFromSlot] = useState(false);
  const [slotDates, setSlotDates] = useState<{ start: Date; end: Date } | null>(null);
  const [temporaryEvent, setTemporaryEvent] = useState<CalendarEvent | null>(null);
  const [externalEditEvent, setExternalEditEvent] = useState<CalendarEvent | null>(null);
  const [externalEditMode, setExternalEditMode] = useState(false);

  const handleAddEvent = (newEvent: CalendarEvent) => {
    setEvents(prev => [...prev, newEvent]);
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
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
    setTemporaryEvent(null);
  };

  const handleSlotSelect = (start: Date, end: Date) => {
    const tempEvent: CalendarEvent = {
      id: 'temp-' + Date.now(),
      title: 'New Event',
      start,
      end,
      isTemporary: true
    };
    
    setSlotDates({ start, end });
    setTemporaryEvent(tempEvent);
    setIsAddingFromSlot(true);
    setSelectedEvent(null);
  };

  const handleEventDrop = (event: CalendarEvent, start: Date, end: Date) => {
    if (event.isTemporary) {
      // Update temporary event and form dates
      const updatedTempEvent = { ...event, start, end };
      setTemporaryEvent(updatedTempEvent);
      setSlotDates({ start, end });
    } else {
      // Handle regular event updates
      setEvents(prev => prev.map(e => 
        e.id === event.id ? { ...e, start, end } : e
      ));
    }
  };

  const handleCancelAdd = () => {
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
  };

  const handleTitleChange = (title: string) => {
    if (temporaryEvent) {
      setTemporaryEvent({
        ...temporaryEvent,
        title: title || 'New Event'
      });
    }
  };

  const handleSaveEvent = (event: CalendarEvent) => {
    if (event.id && events.some(e => e.id === event.id)) {
      // Update existing event
      setEvents(prev => prev.map(e => e.id === event.id ? { ...e, ...event } : e));
    } else {
      // Add new event
      setEvents(prev => [...prev, event]);
    }
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
  };

  // Helper to fetch TA name by id
  async function fetchTANameById(taId: string): Promise<string | null> {
    try {
      const res = await fetch('/api/calendar/tas');
      const tas = await res.json();
      const ta = tas.find((t: any) => t.id === taId);
      return ta ? ta.name : null;
    } catch {
      return null;
    }
  }

  // Handler for dropping a TA onto an event box
  const handleTADrop = async (eventId: string, taId: string) => {
    const taName = await fetchTANameById(taId);
    if (!taName) return;
    // Check if this is the temporary event
    if (temporaryEvent && temporaryEvent.id === eventId) {
      const assignedTAs = temporaryEvent.assignedTAs || [];
      if (!assignedTAs.includes(taName)) {
        setTemporaryEvent({ ...temporaryEvent, assignedTAs: [...assignedTAs, taName] });
      }
      return;
    }
    // Otherwise, handle as a regular event
    const event = events.find(e => e.id === eventId);
    if (!event) return;
    const assignedTAs = event.assignedTAs || [];
    let newAssignedTAs = assignedTAs;
    if (!assignedTAs.includes(taName)) {
      newAssignedTAs = [...assignedTAs, taName];
    }
    setExternalEditEvent({ ...event, assignedTAs: newAssignedTAs });
    setExternalEditMode(true);
    setSelectedEvent(event);
  };

  // Combine regular events with temporary event
  const allEvents = temporaryEvent ? [...events, temporaryEvent] : events;

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 p-4 lg:p-6 min-h-screen">
      {/* Calendar Component - Full width on mobile, flex-1 on desktop */}
      <div className="flex-1 min-w-0">
        <Calendar 
          events={allEvents}
          onEventClick={handleEventClick}
          onDeleteEvent={handleDeleteEvent}
          onAddEvent={handleAddEvent}
          onSlotSelect={handleSlotSelect}
          onEventDrop={handleEventDrop}
          onTADrop={handleTADrop}
        />
      </div>
      
      {/* EventInfoSidebar Component - Full width on mobile, fixed width on desktop */}
      <div className="w-full lg:w-96 lg:flex-shrink-0">
        <EventInfoSidebar
          events={events}
          onAddEvent={handleSaveEvent}
          onDeleteEvent={handleDeleteEvent}
          onEventClick={handleEventClick}
          selectedEvent={selectedEvent}
          isAddingFromSlot={isAddingFromSlot}
          slotDates={slotDates}
          onCancelAdd={handleCancelAdd}
          onTitleChange={handleTitleChange}
          externalEditEvent={externalEditEvent}
          externalEditMode={externalEditMode}
          onExternalEditEnd={() => setExternalEditMode(false)}
          temporaryEvent={temporaryEvent}
        />
      </div>
    </div>
  );
};

export default CalendarWithEvents; 