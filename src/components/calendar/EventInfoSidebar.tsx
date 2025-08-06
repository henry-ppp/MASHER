'use client';

import React, { useState } from 'react';
import { CourseMeeting } from '@/lib/calendar-helpers';
import EventDetails from './EventDetails';
import SectionDetails from './SectionDetails';
import EventListView from './EventListView';
import BackToListButton from './BackToListButton';
import { Button } from '@/components/ui/button';

// Helper to get user roles from localStorage
function getUserRoles(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    return user.roles || [];
  } catch {
    return [];
  }
}

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface EventInfoSidebarProps {
  events: CalendarEvent[];
  allCourseMeetings: any[];
  onAddEvent: (event: CalendarEvent) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onEditEvent?: (event: CalendarEvent) => void;
  onEventClick?: (event: CalendarEvent | CourseMeeting[]) => void;
  selectedEvent?: CalendarEvent | CourseMeeting[] | null;
  isAddingFromSlot?: boolean;
  slotDates?: { start: Date; end: Date } | null;
  onCancelAdd?: () => void;
  onTitleChange?: (title: string) => void;
  externalEditEvent?: CalendarEvent | null;
  externalEditMode?: boolean;
  onExternalEditEnd?: () => void;
  temporaryEvent?: CalendarEvent | null;
  loading?: boolean;
}

// Helper to detect if selectedEvent is a section/meeting (from backend)
function isSectionMeeting(obj: any): boolean {
  if (Array.isArray(obj)) {
    return obj.length > 0 && isSectionMeeting(obj[0]);
  }
  return obj && (
    obj.isCourseMeeting === true ||
    (typeof obj.courseSubject === 'string' && typeof obj.courseNumber === 'string') ||
    (typeof obj.courseTitle === 'string' && typeof obj.offeringSection === 'string')
  );
}

export const EventInfoSidebar: React.FC<EventInfoSidebarProps> = ({
  events,
  allCourseMeetings = [],
  onAddEvent,
  onDeleteEvent,
  onEditEvent,
  onEventClick,
  selectedEvent,
  isAddingFromSlot = false,
  slotDates,
  onCancelAdd,
  onTitleChange,
  externalEditEvent,
  externalEditMode,
  onExternalEditEnd,
  temporaryEvent,
  loading = false
}) => {
  const [mode, setMode] = useState<'list' | 'add' | 'view' | 'edit'>('list');
  const [editingEvent, setEditingEvent] = useState<CalendarEvent | null>(null);
  const [userRoles, setUserRoles] = React.useState<string[]>([]);

  React.useEffect(() => {
    setUserRoles(getUserRoles());
  }, []);

  // Sync mode with selectedEvent, slot selection, and external edit
  React.useEffect(() => {
    if (externalEditMode && externalEditEvent) {
      setEditingEvent(externalEditEvent);
      setMode('edit');
    } else if (isAddingFromSlot) {
      setMode('add');
    } else if (selectedEvent) {
      setMode('view');
    } else {
      setMode('list');
    }
  }, [selectedEvent, isAddingFromSlot, externalEditMode, externalEditEvent]);

  const handleAddEventClick = () => setMode('add');
  const handleSaveEvent = (newEvent: CalendarEvent) => {
    onAddEvent(newEvent);
    setMode('list');
    if (onExternalEditEnd) onExternalEditEnd();
  };
  const handleCancelAdd = () => {
    setMode('list');
    if (onCancelAdd) onCancelAdd();
    if (onExternalEditEnd) onExternalEditEnd();
  };
  const handleEventClick = (event: CalendarEvent | CourseMeeting[]) => {
    if (onEventClick) onEventClick(event);
    setMode('view');
  };
  const handleBackToList = () => {
    if (onEventClick) onEventClick(null as any);
    setMode('list');
  };
  const handleEditEvent = (event: CalendarEvent) => {
    setEditingEvent(event);
    setMode('edit');
  };

  // Section edit/delete handlers
  const handleEditSection = (meetings: any[]) => {
    alert('Edit section: ' + (meetings[0]?.offeringSection || ''));
  };
  const handleDeleteSection = (meetings: any[]) => {
    if (window.confirm('Are you sure you want to delete this section?')) {
      alert('Delete section: ' + (meetings[0]?.offeringSection || ''));
    }
  };

  // Determine if user can see scheduled events
  const canSeeScheduledEvents = userRoles.includes('ta') || userRoles.includes('instructor') || userRoles.includes('admin');

  // Loading component
  const LoadingView = () => (
    <div className="flex items-center justify-center min-h-[400px]">
      <div className="text-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-600 mx-auto mb-4"></div>
        <p className="text-gray-600">Loading schedule...</p>
      </div>
    </div>
  );

  return (
    <div className="bg-white border border-gray-200 rounded-lg shadow-sm p-4 lg:p-6 w-full">
      {/* Show loading state */}
      {loading ? (
        <LoadingView />
      ) : (
        <>
          {/* Only show the top bar in list mode */}
          {mode === 'list' && (
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
              <h2 className="text-xl font-semibold text-gray-800">Schedule</h2>
            </div>
          )}

          {/* Responsive card container for event/section lists */}
          {mode === 'list' ? (
            <div className="flex flex-wrap gap-6 justify-start items-stretch w-full">
              <EventListView
                events={canSeeScheduledEvents ? events : []}
                allCourseMeetings={allCourseMeetings}
                onEventClick={handleEventClick}
                onDeleteEvent={onDeleteEvent}
                onEditEvent={handleEditEvent}
                onAddEventClick={canSeeScheduledEvents ? handleAddEventClick : undefined}
                onEditSection={handleEditSection}
                onDeleteSection={handleDeleteSection}
              />
            </div>
          ) : mode === 'add' ? (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
                <h2 className="text-xl font-semibold text-gray-800">Details</h2>
                <BackToListButton onClick={handleBackToList} />
              </div>
              <EventDetails
                onSave={handleSaveEvent}
                onCancel={handleCancelAdd}
                preFilledDates={slotDates}
                preFilledEvent={temporaryEvent}
                onTitleChange={onTitleChange}
              />
            </>
          ) : mode === 'edit' ? (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
                <h2 className="text-xl font-semibold text-gray-800">Details</h2>
                <BackToListButton onClick={handleBackToList} />
              </div>
              <EventDetails
                onSave={handleSaveEvent}
                onCancel={handleCancelAdd}
                preFilledEvent={editingEvent}
                onTitleChange={onTitleChange}
              />
            </>
          ) : selectedEvent && mode === 'view' ? (
            <>
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-3 sm:gap-0">
                <h2 className="text-xl font-semibold text-gray-800">Details</h2>
                <BackToListButton onClick={handleBackToList} />
              </div>
              {isSectionMeeting(selectedEvent) ? (
                <SectionDetails meeting={selectedEvent} onEdit={handleEditSection} onDelete={handleDeleteSection} />
              ) : (
                <EventDetails
                  preFilledEvent={Array.isArray(selectedEvent) ? null : selectedEvent}
                  readOnly
                  onSave={() => {}}
                  onCancel={() => {}}
                  onEdit={handleEditEvent}
                  onDelete={onDeleteEvent}
                />
              )}
            </>
          ) : null}
        </>
      )}
    </div>
  );
};

export default EventInfoSidebar; 