'use client';

import React, { useState, useRef } from 'react';
import FloatingAddEventForm from './FloatingAddEventForm';
import EventListView from './EventListView';
import EventDetails from './EventDetails';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface EventInfoSidebarProps {
  events: CalendarEvent[];
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onEventClick?: (event: CalendarEvent) => void;
  selectedEvent?: CalendarEvent | null;
} 

export const EventInfoSidebar: React.FC<EventInfoSidebarProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  onEventClick,
  selectedEvent
}) => {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const addButtonRef = useRef<HTMLButtonElement>(null);

  const handleAddEvent = () => {
    setIsFormOpen(!isFormOpen);
  };

  const handleSaveEvent = (newEvent: CalendarEvent) => {
    onAddEvent(newEvent);
  };

  const handleEventClick = (event: CalendarEvent) => {
    if (onEventClick) {
      onEventClick(event);
    }
  };

  const handleBackToList = () => {
    if (onEventClick) {
      onEventClick(null as any); // Clear selected event
    }
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 lg:p-6 w-full">
      {/* Header with Add Event Button - Relative container for form positioning */}
      <div className="relative flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
        <h2 className="text-xl font-semibold text-gray-800">Events</h2>
        <button
          ref={addButtonRef}
          onClick={handleAddEvent}
          className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-green-500 border border-green-500 rounded-lg hover:bg-green-600 transition-colors"
        >
          Add Event
        </button>

        {/* Floating Add Event Form */}
        <FloatingAddEventForm
          isOpen={isFormOpen}
          onClose={() => setIsFormOpen(false)}
          onSave={handleSaveEvent}
          buttonRef={addButtonRef}
        />
      </div>

      {/* Conditional Rendering: Event Details or Event List */}
      {selectedEvent ? (
        <EventDetails
          event={selectedEvent}
          onBackToList={handleBackToList}
          onDeleteEvent={onDeleteEvent}
        />
      ) : (
        <EventListView
          events={events}
          onEventClick={handleEventClick}
          onDeleteEvent={onDeleteEvent}
        />
      )}
    </div>
  );
};

export default EventInfoSidebar; 