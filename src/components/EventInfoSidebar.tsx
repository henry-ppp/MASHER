'use client';

import React, { useState } from 'react';
import EventListView from './EventListView';
import EventDetails from './EventDetails';
import AddEventForm from './AddEventForm';
import { Button } from '@/components/ui/button';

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
  isAddingFromSlot?: boolean;
  slotDates?: { start: Date; end: Date } | null;
  onCancelAdd?: () => void;
}

export const EventInfoSidebar: React.FC<EventInfoSidebarProps> = ({
  events,
  onAddEvent,
  onDeleteEvent,
  onEventClick,
  selectedEvent,
  isAddingFromSlot = false,
  slotDates,
  onCancelAdd
}) => {
  const [mode, setMode] = useState<'list' | 'add' | 'view'>(
    selectedEvent ? 'view' : 'list'
  );

  // Sync mode with selectedEvent and slot selection
  React.useEffect(() => {
    if (isAddingFromSlot) {
      setMode('add');
    } else if (selectedEvent) {
      setMode('view');
    } else {
      setMode('list');
    }
  }, [selectedEvent, isAddingFromSlot]);

  const handleAddEventClick = () => setMode('add');
  const handleSaveEvent = (newEvent: CalendarEvent) => {
    onAddEvent(newEvent);
    setMode('list');
  };
  const handleCancelAdd = () => {
    setMode('list');
    if (onCancelAdd) onCancelAdd();
  };
  const handleEventClick = (event: CalendarEvent) => {
    if (onEventClick) onEventClick(event);
    setMode('view');
  };
  const handleBackToList = () => {
    if (onEventClick) onEventClick(null as any);
    setMode('list');
  };

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 lg:p-6 w-full">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
        <h2 className="text-xl font-semibold text-gray-800">Events</h2>
        <Button onClick={handleAddEventClick} className="w-full sm:w-auto">
          Add Event
        </Button>
      </div>

      {/* Conditional Rendering: Add Event Form, Event Details, or Event List */}
      {mode === 'add' ? (
        <AddEventForm 
          onSave={handleSaveEvent} 
          onCancel={handleCancelAdd}
          preFilledDates={slotDates}
        />
      ) : selectedEvent && mode === 'view' ? (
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