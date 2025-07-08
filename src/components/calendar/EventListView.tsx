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

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface EventListViewProps {
  events: CalendarEvent[];
  onEventClick: (event: CalendarEvent) => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onEditEvent?: (event: CalendarEvent) => void;
}

export const EventListView: React.FC<EventListViewProps> = ({
  events,
  onEventClick,
  onDeleteEvent,
  onEditEvent
}) => {
  const [eventToDelete, setEventToDelete] = useState<CalendarEvent | null>(null);

  // Separate events with dates and without dates
  const eventsWithDates = events.filter(event => event.start && event.end);
  const eventsWithoutDates = events.filter(event => !event.start || !event.end);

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
    <div className="space-y-4">
      {/* Events with Dates */}
      {eventsWithDates.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-3">Scheduled Events</h3>
          <div className="space-y-2">
            {eventsWithDates.map((event) => (
              <div
                key={event.id}
                onClick={() => onEventClick(event)}
                className="bg-blue-50 border border-blue-200 rounded-lg p-3 cursor-pointer hover:bg-blue-100 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-blue-900">{event.title}</h4>
                    <p className="text-sm text-blue-700">
                      {event.start && event.end
                        ? `${safeFormat(event.start, 'MMM dd, yyyy')} - ${safeFormat(event.end, 'MMM dd, yyyy')}`
                        : 'No date assigned'}
                    </p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEventToDelete(event);
                    }}
                    className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
                    title="Delete event"
                  >
                    <Trash2Icon className="w-4 h-4" />
                  </button>
                  {onEditEvent && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onEditEvent(event);
                      }}
                      className="text-blue-500 hover:text-blue-700 text-sm font-bold ml-2"
                      title="Edit event"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Events without Dates */}
      {eventsWithoutDates.length > 0 && (
        <div>
          <h3 className="text-sm font-medium text-gray-600 mb-3">Unscheduled Events</h3>
          <div className="space-y-2">
            {eventsWithoutDates.map((event) => (
              <div
                key={event.id}
                onClick={() => onEventClick(event)}
                className="bg-gray-50 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900">{event.title}</h4>
                    <p className="text-sm text-gray-600">No date assigned</p>
                  </div>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      setEventToDelete(event);
                    }}
                    className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
                    title="Delete event"
                  >
                    <Trash2Icon className="w-4 h-4" />
                  </button>
                  {onEditEvent && (
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        onEditEvent(event);
                      }}
                      className="text-blue-500 hover:text-blue-700 text-sm font-bold ml-2"
                      title="Edit event"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Empty State */}
      {events.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-500">No events yet</p>
          <p className="text-sm text-gray-400 mt-1">Click "Add Event" to create your first event</p>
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