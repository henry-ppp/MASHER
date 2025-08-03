'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Calendar from './Calendar';
import EventInfoSidebar from './EventInfoSidebar';
import { CourseMeeting, convertMeetingsToEvents, CalendarEvent } from '@/lib/calendar-helpers';
import clsx from 'clsx';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

interface Course {
  id: string;
  title: string;
  subject?: string;
  number?: string;
}

// Helper to generate a valid UUID v4 (not cryptographically secure)
function generateTempUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0, v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Helper to ensure an event always has a UUID
function ensureEventUUID(event: CalendarEvent): CalendarEvent {
  if (!event.id) {
    return { ...event, id: generateTempUUID() };
  }
  return event;
}

// Custom hook to determine if an event is being edited
function useIsEditingEvent(events: CalendarEvent[], event: CalendarEvent | null): boolean {
  if (!event || !event.id) return false;
  return events.some(e => e.id === event.id);
}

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

interface CalendarWithEventsProps {
  courseId?: string;
}

export const CalendarWithEvents: React.FC<CalendarWithEventsProps> = ({ courseId }) => {
  const [courses, setCourses] = useState<Course[]>([]);
  const [selectedCourseId, setSelectedCourseId] = useState<string | null>(courseId || null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [selectedTermCode, setSelectedTermCode] = useState<string | null>(null);
  const [regularEvents, setRegularEvents] = useState<CalendarEvent[]>([]);
  const [courseMeetings, setCourseMeetings] = useState<CourseMeeting[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<CalendarEvent | CourseMeeting[] | null>(null);
  const [isAddingFromSlot, setIsAddingFromSlot] = useState(false);
  const [slotDates, setSlotDates] = useState<{ start: Date; end: Date } | null>(null);
  const [temporaryEvent, setTemporaryEvent] = useState<CalendarEvent | null>(null);
  const [externalEditEvent, setExternalEditEvent] = useState<CalendarEvent | null>(null);
  const [externalEditMode, setExternalEditMode] = useState(false);
  const [currentDateRange, setCurrentDateRange] = useState<{ start: Date; end: Date }>({
    start: new Date(new Date().getFullYear(), new Date().getMonth(), 1),
    end: new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0)
  });

  // Add logic to auto-navigate calendar to selected event/section if not visible
  const [calendarDate, setCalendarDate] = useState<Date>(new Date());
  const [lastNavigatedSelection, setLastNavigatedSelection] = useState<any>(null);
  const [selectionSource, setSelectionSource] = useState<'calendar' | 'sidebar' | null>(null);
  const [calendarCollapsed, setCalendarCollapsed] = useState(false);

  // Debug calendar date changes
  useEffect(() => {
    console.log('🔍 [DEBUG] Calendar date changed:', calendarDate);
  }, [calendarDate]);

  // Auto-navigate to second week of term on initial load if current date is not in any term
  useEffect(() => {
    if (courseMeetings.length === 0) return;
    
    console.log('🔍 [DEBUG] Checking initial calendar navigation for term dates');
    
    // Get the selected term from course meetings
    const selectedTermMeetings = courseMeetings.filter(meeting => {
      // Use the selected term code, or default to the first meeting's term if none selected
      const targetTermCode = selectedTermCode || courseMeetings[0].termCode;
      return meeting.termCode === targetTermCode;
    });
    
    if (selectedTermMeetings.length === 0) {
      console.log('🔍 [DEBUG] No meetings for selected term');
      return;
    }
    
    const firstMeeting = selectedTermMeetings[0];
    const termStart = new Date(firstMeeting.termStartDate);
    const termEnd = new Date(firstMeeting.termEndDate);
    const currentDate = new Date();
    
    console.log('🔍 [DEBUG] Selected term:', {
      termCode: firstMeeting.termCode,
      termName: firstMeeting.termName,
      termStart,
      termEnd,
      currentDate,
      isCurrentDateInTerm: currentDate >= termStart && currentDate <= termEnd
    });
    
    // Check if current date is within the selected term
    if (currentDate >= termStart && currentDate <= termEnd) {
      console.log('🔍 [DEBUG] Current date is within selected term, staying on today');
      return;
    }
    
    // If current date is before the term, navigate to second week
    if (currentDate < termStart) {
      console.log('🔍 [DEBUG] Current date is before selected term, navigating to second week');
      
      const meetingDay = firstMeeting.dayOfWeek;
      
      // Find the first occurrence of the meeting day
      let firstOccurrence = new Date(termStart);
      while (firstOccurrence.getDay() !== meetingDay) {
        firstOccurrence.setDate(firstOccurrence.getDate() + 1);
      }
      
      // Navigate to the second week (add 7 days to first occurrence)
      const secondWeekDate = new Date(firstOccurrence);
      secondWeekDate.setDate(secondWeekDate.getDate() + 7);
      
      console.log('🔍 [DEBUG] Initial navigation to second week:', {
        termStart,
        firstOccurrence,
        secondWeekDate,
        meetingDay
      });
      
      setCalendarDate(secondWeekDate);
    } else {
      console.log('🔍 [DEBUG] Current date is after selected term, staying on today');
    }
  }, [courseMeetings, selectedTermCode]); // Run when courseMeetings or selectedTermCode changes

  // Auto-navigate calendar when section is selected from sidebar
  // Logic:
  // - If term is happening in current date range: stay on today
  // - If term is not happening in current date range: navigate to second week of term
  useEffect(() => {
    console.log('🔍 [DEBUG] Navigation useEffect triggered:', {
      selectedEvent: selectedEvent ? (Array.isArray(selectedEvent) ? 'Section' : 'Event') : 'None',
      lastNavigatedSelection: lastNavigatedSelection ? 'Exists' : 'None',
      selectionSource,
      currentDateRange: { start: currentDateRange.start, end: currentDateRange.end }
    });

    if (!selectedEvent) {
      console.log('🔍 [DEBUG] No selected event - returning early');
      return;
    }
    
    // Only auto-navigate if the selection has changed and came from the sidebar
    if (selectedEvent === lastNavigatedSelection) {
      console.log('🔍 [DEBUG] Selected event is same as last navigated - returning early');
      return;
    }
    
    if (selectionSource !== 'sidebar') {
      console.log('🔍 [DEBUG] Selection source is not sidebar:', selectionSource);
      return;
    }
    
    console.log('🔍 [DEBUG] Proceeding with navigation logic');
    
    // Helper to check if a date range overlaps with the current calendar view
    const isRangeInView = (rangeStart: Date, rangeEnd: Date) => {
      const result = (
        rangeEnd >= currentDateRange.start &&
        rangeStart <= currentDateRange.end
      );
      console.log('🔍 [DEBUG] isRangeInView check:', {
        rangeStart,
        rangeEnd,
        currentRangeStart: currentDateRange.start,
        currentRangeEnd: currentDateRange.end,
        result
      });
      return result;
    };

    // Helper to check if a term is happening in the current date range
    const isTermInCurrentRange = (section: CourseMeeting[]) => {
      if (!section || section.length === 0) {
        console.log('🔍 [DEBUG] Section is empty or null');
        return false;
      }
      
      const firstMeeting = section[0];
      const termStart = new Date(firstMeeting.termStartDate);
      const termEnd = new Date(firstMeeting.termEndDate);
      
      console.log('🔍 [DEBUG] Term dates:', {
        termStart,
        termEnd,
        firstMeeting: {
          courseTitle: firstMeeting.courseTitle,
          offeringSection: firstMeeting.offeringSection,
          termCode: firstMeeting.termCode,
          termName: firstMeeting.termName
        }
      });
      
      // Check if the current date range overlaps with the term
      return isRangeInView(termStart, termEnd);
    };

    let navigated = false;
    if (Array.isArray(selectedEvent)) {
      // Section: check if term is happening in current range
      const isTermInRange = isTermInCurrentRange(selectedEvent);
      console.log('🔍 [DEBUG] Term navigation:', {
        section: selectedEvent[0]?.courseTitle,
        isTermInRange,
        currentRange: { start: currentDateRange.start, end: currentDateRange.end },
        termRange: selectedEvent[0] ? {
          start: new Date(selectedEvent[0].termStartDate),
          end: new Date(selectedEvent[0].termEndDate)
        } : null
      });
      
      if (!isTermInRange) {
        // Term is not in current range - navigate to second week of term
        const firstMeeting = selectedEvent[0];
        if (!firstMeeting) {
          console.log('🔍 [DEBUG] No first meeting found - returning early');
          return;
        }
        
        const termStart = new Date(firstMeeting.termStartDate);
        const meetingDay = firstMeeting.dayOfWeek;
        
        console.log('🔍 [DEBUG] Calculating navigation date for term:', {
          termStart,
          meetingDay,
          currentCalendarDate: calendarDate
        });
        
        // Find the first occurrence of the meeting day
        let firstOccurrence = new Date(termStart);
        while (firstOccurrence.getDay() !== meetingDay) {
          firstOccurrence.setDate(firstOccurrence.getDate() + 1);
        }
        
        // Navigate to the second week (add 7 days to first occurrence)
        const secondWeekDate = new Date(firstOccurrence);
        secondWeekDate.setDate(secondWeekDate.getDate() + 7);
        
        console.log('🔍 [DEBUG] Navigating to second week of term:', {
          firstOccurrence,
          secondWeekDate,
          meetingDay,
          willSetCalendarDate: true
        });
        
        setCalendarDate(secondWeekDate);
        navigated = true;
      } else {
        console.log('🔍 [DEBUG] Term is in current range - staying on today');
      }
      // If term is in current range, don't navigate (stay on today)
    } else {
      // Regular event: check if any part of the event is in view
      console.log('🔍 [DEBUG] Regular event navigation:', {
        eventTitle: selectedEvent.title,
        eventStart: selectedEvent.start,
        eventEnd: selectedEvent.end
      });
      
      if (!isRangeInView(selectedEvent.start, selectedEvent.end)) {
        console.log('🔍 [DEBUG] Regular event not in view - navigating to event start');
        setCalendarDate(selectedEvent.start);
        navigated = true;
      } else {
        console.log('🔍 [DEBUG] Regular event is in view - staying on current date');
      }
    }
    
    if (navigated) {
      console.log('🔍 [DEBUG] Navigation completed, updating state');
      setLastNavigatedSelection(selectedEvent);
      setSelectionSource(null); // Reset after navigation
    } else {
      console.log('🔍 [DEBUG] No navigation needed');
    }
  }, [selectedEvent, currentDateRange.start, currentDateRange.end, lastNavigatedSelection, selectionSource]);

  // When selection is cleared, reset lastNavigatedSelection and selectionSource
  useEffect(() => {
    if (!selectedEvent && lastNavigatedSelection) {
      setLastNavigatedSelection(null);
      setSelectionSource(null);
    }
  }, [selectedEvent, lastNavigatedSelection]);

  // Fetch courses on mount
  useEffect(() => {
    fetch('/api/calendar/courses')
      .then(res => res.json())
      .then(data => {
        const fetchedCourses: Course[] = data.courses || data;
        // Ensure we only keep distinct course IDs to prevent duplicate <option> keys
        const uniqueCourses = fetchedCourses.filter(
          (c, idx, arr) => c.id && arr.findIndex(x => x.id === c.id) === idx
        );
        setCourses(uniqueCourses);
        
        // If courseId is provided and exists in the fetched courses, select it
        if (courseId && uniqueCourses.find(c => c.id === courseId)) {
          setSelectedCourseId(courseId);
        } else if (uniqueCourses.length > 0) {
          // Otherwise, default to the first course
          setSelectedCourseId(uniqueCourses[0].id);
        }
      });
  }, [courseId]);

  // Fetch course meetings for selected course
  useEffect(() => {
    if (!selectedCourseId) return;
    
    // console.log('Fetching course meetings for courseId:', selectedCourseId);
    
    fetch(`/api/calendar/meetings?courseId=${selectedCourseId}`)
      .then(res => res.json())
      .then(data => {
        // console.log('Course meetings API response:', data);
        const meetings = data.meetings || [];
        setCourseMeetings(meetings);
        
        // Set default selected term to the first term found
        if (meetings.length > 0 && !selectedTermCode) {
          setSelectedTermCode(meetings[0].termCode);
        }
      })
      .catch(error => {
        console.error('Error fetching course meetings:', error);
        setCourseMeetings([]);
      });
  }, [selectedCourseId, selectedTermCode]);

  // Fetch events for selected course
  useEffect(() => {
    if (!selectedCourseId) return;
    fetch(`/api/calendar/events?courseId=${selectedCourseId}`)
      .then(res => res.json())
      .then(data => {
        const events = (data.events || data).map((e: any) => ({ ...e, start: new Date(e.start), end: new Date(e.end) }));
        setRegularEvents(events);
      })
      .catch(error => {
        console.error('Error fetching events:', error);
        setRegularEvents([]);
      });
  }, [selectedCourseId]);

  // Combine regular events and meeting events
  const meetingEvents = courseMeetings.length > 0 && currentDateRange
    ? convertMeetingsToEvents(courseMeetings, currentDateRange.start, currentDateRange.end)
    : [];
  
  const allEvents = [...regularEvents, ...meetingEvents];
  const displayEvents = temporaryEvent ? [...allEvents, temporaryEvent] : allEvents;

  // --- Only show course sections for scheduler role ---
  const userRoles = getUserRoles();
  const isScheduler = userRoles.includes('ta_scheduler') && !userRoles.some(r => ['admin', 'ta', 'instructor'].includes(r));
  const calendarEvents = isScheduler
    ? displayEvents.filter(e => e.isCourseMeeting)
    : displayEvents;
  
  // Extract selected event ID for highlighting
  const selectedEventId = selectedEvent 
    ? Array.isArray(selectedEvent) 
      ? selectedEvent[0]?.offeringId // For course meetings, use offeringId
      : selectedEvent.id // For regular events, use id
    : temporaryEvent?.id || null; // Include temporary events for highlighting
  
  // console.log('Combined events:', {
  //   regularEventsCount: regularEvents.length,
  //   meetingEventsCount: meetingEvents.length,
  //   allEventsCount: allEvents.length,
  //   displayEventsCount: displayEvents.length
  // });

  const refreshEvents = () => {
    if (!selectedCourseId) return;
    
    fetch(`/api/calendar/events?courseId=${selectedCourseId}`)
      .then(res => res.json())
      .then(data => {
        setRegularEvents((data.events || data).map((e: any) => ({ ...e, start: new Date(e.start), end: new Date(e.end) })));
      })
      .catch(error => {
        console.error('Error refreshing events:', error);
      });
  };

  const handleAddEvent = async (newEvent: CalendarEvent) => {
    const payload = {
      ...newEvent,
      courseId: selectedCourseId,
      start: newEvent.start instanceof Date ? newEvent.start.toISOString() : newEvent.start,
      end: newEvent.end instanceof Date ? newEvent.end.toISOString() : newEvent.end,
      assignedTAs: Array.isArray(newEvent.assignedTAs) ? newEvent.assignedTAs : [],
    };
    
    // console.log('Creating event with payload:', payload);
    
    const res = await fetch('/api/calendar/events', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    
    if (res.ok) {
      const createdEvent = await res.json();
      // console.log('Event created successfully:', createdEvent);
      
      // Add the new event to the local state immediately
      const eventWithDates = { 
        ...createdEvent, 
        start: new Date(createdEvent.start), 
        end: new Date(createdEvent.end) 
      };
      setRegularEvents(prevEvents => [...prevEvents, eventWithDates]);
    } else {
      console.error('Failed to create event:', res.status, res.statusText);
      const errorData = await res.json();
      console.error('Error details:', errorData);
    }
    
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
  };

  const handleDeleteEvent = async (eventToDelete: CalendarEvent) => {
    // Don't allow deletion of course meetings
    if (eventToDelete.isCourseMeeting) {
      // console.log('Cannot delete course meetings');
      return;
    }
    
    await fetch('/api/calendar/events', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: eventToDelete.id }),
    });
    refreshEvents();
    if (selectedEvent && !Array.isArray(selectedEvent) && selectedEvent.id === eventToDelete.id) {
      setSelectedEvent(null);
    }
  };

  const handleEventClick = (event: CalendarEvent | CourseMeeting[] | null) => {
    console.log('🔍 [DEBUG] handleEventClick called:', {
      event: event ? (Array.isArray(event) ? 'Section' : 'Event') : 'None',
      eventDetails: event ? (Array.isArray(event) ? 
        { courseTitle: event[0]?.courseTitle, offeringSection: event[0]?.offeringSection } : 
        { title: event.title, start: event.start, end: event.end }
      ) : null
    });
    
    // If event is null, clear the selection
    if (!event) {
      console.log('🔍 [DEBUG] Clearing selection');
      setSelectedEvent(null);
      setIsAddingFromSlot(false);
      setSlotDates(null);
      setTemporaryEvent(null);
      return;
    }
    
    // If it's a course meeting event from calendar, find all meetings for that offering
    if (!Array.isArray(event) && event.isCourseMeeting && event.offeringId) {
      console.log('🔍 [DEBUG] Course meeting clicked, finding all meetings for offering:', event.offeringId);
      const offeringMeetings = courseMeetings.filter(meeting => meeting.offeringId === event.offeringId);
      if (offeringMeetings.length > 0) {
        console.log('🔍 [DEBUG] Found meetings for offering:', offeringMeetings.length);
        setSelectedEvent(offeringMeetings);
        setIsAddingFromSlot(false);
        setSlotDates(null);
        setTemporaryEvent(null);
        return;
      }
    }
    // For regular events or if no meetings found, just set the event
    console.log('🔍 [DEBUG] Setting selected event');
    setSelectedEvent(event);
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
  };

  // Wrapped event click handlers to set selection source
  const handleEventClickFromCalendar = (event: CalendarEvent | CourseMeeting[] | null) => {
    console.log('🔍 [DEBUG] Event clicked from calendar:', event ? (Array.isArray(event) ? 'Section' : 'Event') : 'None');
    setSelectionSource('calendar');
    handleEventClick(event);
  };
  const handleEventClickFromSidebar = (event: CalendarEvent | CourseMeeting[] | null) => {
    console.log('🔍 [DEBUG] Event clicked from sidebar:', event ? (Array.isArray(event) ? 'Section' : 'Event') : 'None');
    setSelectionSource('sidebar');
    handleEventClick(event);
  };

  const handleSlotSelect = (start: Date, end: Date) => {
    const tempEvent: CalendarEvent = {
      id: generateTempUUID(),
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
    // Don't allow dragging of course meetings
    if (event.isCourseMeeting) {
      // console.log('Cannot drag course meetings');
      return;
    }
    
    if (event.isTemporary) {
      const updatedTempEvent = { ...event, start, end };
      setTemporaryEvent(updatedTempEvent);
      setSlotDates({ start, end });
    } else {
      handleUpdateEvent({ ...event, start, end });
    }
  };

  const handleUpdateEvent = async (event: CalendarEvent) => {
    // Don't allow updating of course meetings
    if (event.isCourseMeeting) {
      // console.log('Cannot update course meetings');
      return;
    }
    
    const payload = {
      ...event,
      courseId: selectedCourseId,
      start: event.start instanceof Date ? event.start.toISOString() : event.start,
      end: event.end instanceof Date ? event.end.toISOString() : event.end,
      assignedTAs: Array.isArray(event.assignedTAs) ? event.assignedTAs : [],
    };
    const res = await fetch('/api/calendar/events', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (res.ok) {
      const updatedEvent = await res.json();
      // console.log('PUT response:', updatedEvent);
      setRegularEvents(prevEvents => prevEvents.map(e => e.id === updatedEvent.id ? { ...updatedEvent, start: new Date(updatedEvent.start), end: new Date(updatedEvent.end) } : e));
    }
    refreshEvents();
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

  const handleSaveEvent = async (event: CalendarEvent) => {
    const eventWithId = ensureEventUUID(event);
    const isEditing = useIsEditingEvent(regularEvents, eventWithId);
    if (isEditing) {
      handleUpdateEvent(eventWithId);
    } else {
      handleAddEvent(eventWithId);
    }
    setIsAddingFromSlot(false);
    setSlotDates(null);
    setTemporaryEvent(null);
  };

  // Helper to fetch TA name by id
  async function fetchTANameById(taId: string): Promise<string | null> {
    try {
      const res = await fetch(`/api/calendar/tas?courseId=${selectedCourseId}`);
      const tas = await res.json();
      const ta = tas.find((t: any) => t.id === taId);
      return ta ? ta.name : null;
    } catch (error) {
      console.error('Error fetching TA name:', error);
      return null;
    }
  }

  // Handler for dropping a TA onto an event box
  const handleTADrop = async (eventId: string, taId: string) => {
    const taName = await fetchTANameById(taId);
    if (!taName) return;

    if (temporaryEvent && temporaryEvent.id === eventId) {
      const assignedTAs = temporaryEvent.assignedTAs || [];
      if (!assignedTAs.includes(taName)) {
        setTemporaryEvent({ ...temporaryEvent, assignedTAs: [...assignedTAs, taName] });
      }
      return;
    }
    const event = regularEvents.find(e => e.id === eventId);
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

  // Handler for date range changes from calendar
  const handleDateRangeChange = useCallback((start: Date, end: Date) => {
    setCurrentDateRange({ start, end });
  }, []);

  // Find the selected course and section objects
  const selectedCourse = courses.find(c => c.id === selectedCourseId);
  // Gather all sections for the selected course
  const allSections = courseMeetings
    .map(m => ({ id: m.offeringId, name: m.offeringSection }))
    .filter((s, idx, arr) => s.id && arr.findIndex(x => x.id === s.id) === idx);
  const selectedSection = allSections.find(s => s.id === selectedSectionId);

  return (
    <div className="p-4 lg:p-6 w-full flex flex-col text-xs">
      {/* Main content: calendar and sidebar side by side */}
      <div className="flex flex-col lg:flex-row gap-4 lg:gap-6 w-full flex-1 min-h-0">
        {/* Sidebar expands when calendar is collapsed */}
        <div
          className={clsx(
            calendarCollapsed
              ? 'w-full transition-all duration-500'
              : 'w-full lg:w-96 lg:flex-shrink-0 transition-all duration-500',
            'relative'
          )}
          style={{ minWidth: 0 }}
        >
          {/* Toggle collapse button – floats at mid-right on large screens */}
          <button
            className="hidden lg:flex absolute top-1/2 -right-3 -translate-y-1/2 bg-white border border-gray-300 rounded-full shadow p-1 hover:bg-gray-100 transition-colors"
            onClick={() => setCalendarCollapsed(c => !c)}
            type="button"
            aria-label={calendarCollapsed ? 'Expand Calendar' : 'Collapse Calendar'}
          >
            {calendarCollapsed ? (
              <ChevronLeftIcon className="w-5 h-5" />
            ) : (
              <ChevronRightIcon className="w-5 h-5" />
            )}
          </button>

          <EventInfoSidebar
            events={allEvents}
            allCourseMeetings={courseMeetings}
            onAddEvent={handleSaveEvent}
            onDeleteEvent={handleDeleteEvent}
            onEventClick={handleEventClickFromSidebar}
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

        {/* Calendar animates width horizontally */}
        <div
          className={
            calendarCollapsed
              ? 'w-0 min-w-0 max-w-0 overflow-hidden transition-all duration-500'
              : 'flex-1 min-w-0 transition-all duration-500'
          }
          style={{ minWidth: 0 }}
        >
          <Calendar
            events={calendarEvents}
            onEventClick={handleEventClickFromCalendar}
            onDeleteEvent={handleDeleteEvent}
            onAddEvent={handleAddEvent}
            onSlotSelect={handleSlotSelect}
            onEventDrop={handleEventDrop}
            onTADrop={handleTADrop}
            courseId={selectedCourseId}
            onDateRangeChange={handleDateRangeChange}
            selectedEventId={selectedEventId}
            date={calendarDate}
            collapsed={calendarCollapsed}
          />
        </div>
      </div>
    </div>
  );
};

export default CalendarWithEvents; 