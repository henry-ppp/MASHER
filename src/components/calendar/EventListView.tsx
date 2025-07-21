'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
import { Trash2Icon } from 'lucide-react';
import { PencilIcon } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
  DialogDescription,
  DialogClose
} from '@/components/ui/dialog';
import EventCard from './EventCard';
import SectionDetails from './SectionDetails';
import SectionCard from './SectionCard';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
  isCourseMeeting?: boolean;
  type?: string;
  description?: string;
  location?: string;
  dayOfWeek?: number;
  offeringId?: string; // Added offeringId for deduplication
}

interface EventListViewProps {
  events: CalendarEvent[];
  allCourseMeetings: any[];
  onEventClick: (event: CalendarEvent | any[]) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onEditEvent?: (event: CalendarEvent) => void;
  onAddEventClick?: () => void;
  onEditSection?: (meetings: any[]) => void;
  onDeleteSection?: (meetings: any[]) => void;
}

export const EventListView: React.FC<EventListViewProps> = ({
  events,
  allCourseMeetings = [],
  onEventClick,
  onDeleteEvent,
  onEditEvent,
  onAddEventClick,
  onEditSection,
  onDeleteSection
}) => {
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);

  // Deduplicate course meetings by offeringId, dayOfWeek, startTime, endTime, and type
  const uniqueMeetingsMap = new Map();
  allCourseMeetings.forEach(meeting => {
    const key = [
      meeting.offeringId,
      meeting.dayOfWeek,
      meeting.startTime,
      meeting.endTime,
      meeting.type
    ].join('|');
    if (!uniqueMeetingsMap.has(key)) {
      uniqueMeetingsMap.set(key, meeting);
    }
  });
  const courseMeetings = Array.from(uniqueMeetingsMap.values());
  const regularEvents = events.filter(event => !event.isCourseMeeting);

  // Separate regular events with dates and without dates
  const eventsWithDates = regularEvents.filter(event => event.start && event.end);
  const eventsWithoutDates = regularEvents.filter(event => !event.start || !event.end);

  // Group meetings by offeringId
  const offeringMap = new Map();
  allCourseMeetings.forEach(meeting => {
    const key = meeting.offeringId;
    if (!offeringMap.has(key)) offeringMap.set(key, []);
    offeringMap.get(key).push(meeting);
  });
  const courseOfferings = Array.from(offeringMap.values());

  // Helper to safely format dates
  const safeFormat = (date: any, fmt: string) => {
    try {
      if (!date) return '';
      const d = typeof date === 'string' ? new Date(date) : date;
      if (isNaN(d.getTime())) return '';
      return format(d, fmt);
    } catch {
      return '';
    }
  };

  return (
    <div className="space-y-6">
      {/* Course Meetings/Sections */}
      {courseOfferings.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            Course Sections
          </h3>
          <div className="flex flex-row flex-wrap gap-6">
            {courseOfferings.map((meetingsArr) => (
              <div key={meetingsArr[0].offeringId} className="w-[340px] max-w-full">
                <SectionCard
                  meetings={meetingsArr}
                  onMeetingClick={() => onEventClick(meetingsArr)}
                  onEdit={onEditSection}
                  onDelete={onDeleteSection}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Regular Events with Dates */}
      {eventsWithDates.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Scheduled Events
          </h3>
          {/* Add Event Button */}
          <button
            className="w-full mb-2 px-4 py-2 rounded-lg border border-blue-200 bg-blue-50 text-blue-900 font-medium flex items-center justify-center gap-2 hover:bg-blue-100 hover:border-blue-300 transition-colors"
            onClick={onAddEventClick}
            type="button"
          >
            <span className="text-lg font-bold">+</span> Add Event
          </button>
          <div className="flex flex-row flex-wrap gap-6">
            {eventsWithDates.map((event) => (
              <div key={event.id} className="w-[340px] max-w-full">
                <EventCard
                  event={event}
                  onEventClick={onEventClick}
                  onDelete={onDeleteEvent}
                  onEdit={onEditEvent}
                  isScheduled={true}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Regular Events without Dates */}
      {eventsWithoutDates.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold text-gray-800 mb-3 flex items-center gap-2">
            <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
            Unscheduled Events
          </h3>
          <div className="flex flex-row flex-wrap gap-6">
            {eventsWithoutDates.map((event) => (
              <div key={event.id} className="w-[340px] max-w-full">
                <EventCard
                  event={event}
                  onEventClick={onEventClick}
                  onDelete={onDeleteEvent}
                  onEdit={onEditEvent}
                  isScheduled={false}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {events.length === 0 && courseOfferings.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No events or course sections yet</p>
          <p className="text-sm text-gray-400 mt-1">Course sections will appear automatically when available</p>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!eventToDelete} onOpenChange={open => { if (!open) setEventToDelete(null); }}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete "{eventToDelete?.title}"</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete the event "{eventToDelete?.title}"?
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <button className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300">Cancel</button>
            </DialogClose>
            <button
              className="px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700"
              onClick={() => {
                if (eventToDelete) onDeleteEvent(eventToDelete);
                setEventToDelete(null);
              }}
            >
              Delete
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default EventListView; 