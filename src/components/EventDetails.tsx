'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
import { ArrowLeftIcon, PencilIcon, Trash2Icon } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface EventDetailsProps {
  event: CalendarEvent;
  onBackToList: () => void;
  onDeleteEvent: (event: CalendarEvent) => void;
  onEditEvent?: (event: CalendarEvent) => void;
}

export const EventDetails: React.FC<EventDetailsProps> = ({
  event,
  onBackToList,
  onDeleteEvent,
  onEditEvent
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Event Details</h3>
        <div className="flex items-center gap-2">

          <button
            onClick={onBackToList}
            className="text-sm text-gray-600 hover:text-gray-800 flex items-center"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-1" />
            Back
          </button>
        </div>
      </div>
      <div className="relative bg-gray-50 rounded-lg p-4 space-y-3">
        <div className="absolute top-0 right-0 flex gap-2 p-2">
          <button
            onClick={() => onDeleteEvent(event)}
            className="text-red-600 hover:text-red-800 transition-colors"
            title="Delete Event"
            aria-label="Delete Event"
          >
            <Trash2Icon className="w-5 h-5" />
          </button>
          <button
            onClick={() => onEditEvent && onEditEvent(event)}
            className="text-blue-600 hover:text-blue-800 transition-colors"
            title="Edit Event"
            aria-label="Edit Event"
          >
            <PencilIcon className="w-5 h-5" />
          </button>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Title</label>
          <p className="text-gray-800 font-medium">{event.title}</p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">Start Date</label>
          <p className="text-gray-800">
            {format(event.start, 'MMM dd, yyyy')}
          </p>
        </div>
        <div>
          <label className="text-sm font-medium text-gray-600">End Date</label>
          <p className="text-gray-800">
            {format(getDisplayEndDate(event.start, event.end), 'MMM dd, yyyy')}
          </p>
        </div>
      </div>
    </div>
  );
};

function getDisplayEndDate(start: Date, end: Date) {
  if (
    start.getFullYear() !== end.getFullYear() ||
    start.getMonth() !== end.getMonth() ||
    start.getDate() !== end.getDate()
  ) {
    return new Date(end.getTime() - 24 * 60 * 60 * 1000);
  }
  return end;
}

export default EventDetails; 