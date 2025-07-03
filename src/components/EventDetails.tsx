'use client';

import React from 'react';
import { format } from 'date-fns';
import { ArrowLeftIcon } from 'lucide-react';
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
}

export const EventDetails: React.FC<EventDetailsProps> = ({
  event,
  onBackToList,
  onDeleteEvent
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Event Details</h3>
        <button
          onClick={onBackToList}
          className="text-sm text-blue-500 hover:text-blue-700"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />Back to List
        </button>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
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
            {format(event.end, 'MMM dd, yyyy')}
          </p>
        </div>
        
        <div className="pt-2">
          <button
            onClick={() => onDeleteEvent(event)}
            className="w-full px-3 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
          >
            Delete Event
          </button>
        </div>
      </div>
    </div>
  );
};

export default EventDetails; 