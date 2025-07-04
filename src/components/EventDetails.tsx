'use client';

import React, { useState } from 'react';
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
  onEditEvent?: (event: CalendarEvent) => void;
}

export const EventDetails: React.FC<EventDetailsProps> = ({
  event,
  onBackToList,
  onDeleteEvent,
  onEditEvent
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(event.title);
  const [editedStartDate, setEditedStartDate] = useState(event.start.toISOString().split('T')[0]);
  const [editedEndDate, setEditedEndDate] = useState(event.end.toISOString().split('T')[0]);

  const handleEditClick = () => {
    setIsEditing(true);
  };

  const handleConfirmEdit = () => {
    if (onEditEvent) {
      const updatedEvent = {
        ...event,
        title: editedTitle,
        start: new Date(editedStartDate),
        end: new Date(editedEndDate)
      };
      onEditEvent(updatedEvent);
    }
    setIsEditing(false);
  };

  const handleCancelEdit = () => {
    setEditedTitle(event.title);
    setEditedStartDate(event.start.toISOString().split('T')[0]);
    setEditedEndDate(event.end.toISOString().split('T')[0]);
    setIsEditing(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold text-gray-800">Event Details</h3>
        <button
          onClick={onBackToList}
          className="text-sm text-gray-600 hover:text-gray-800 flex items-center"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-1" />
          Back
        </button>
      </div>
      
      <div className="bg-gray-50 rounded-lg p-4 space-y-3">
        <div>
          <label className="text-sm font-medium text-gray-600">Title</label>
          {isEditing ? (
            <input
              type="text"
              value={editedTitle}
              onChange={(e) => setEditedTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <p className="text-gray-800 font-medium">{event.title}</p>
          )}
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-600">Start Date</label>
          {isEditing ? (
            <input
              type="date"
              value={editedStartDate}
              onChange={(e) => setEditedStartDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <p className="text-gray-800">
              {format(event.start, 'MMM dd, yyyy')}
            </p>
          )}
        </div>
        
        <div>
          <label className="text-sm font-medium text-gray-600">End Date</label>
          {isEditing ? (
            <input
              type="date"
              value={editedEndDate}
              onChange={(e) => setEditedEndDate(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          ) : (
            <p className="text-gray-800">
              {format(event.end, 'MMM dd, yyyy')}
            </p>
          )}
        </div>
        
        <div className="flex space-x-2 pt-2">
          {isEditing ? (
            <>
              <button
                onClick={handleConfirmEdit}
                className="flex-1 px-3 py-2 text-sm font-medium text-white bg-green-600 border border-green-600 rounded-md hover:bg-green-700 transition-colors"
              >
                Confirm
              </button>
              <button
                onClick={handleCancelEdit}
                className="flex-1 px-3 py-2 text-sm font-medium text-gray-600 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
              >
                Cancel
              </button>
            </>
          ) : (
            <>
              <button
                onClick={handleEditClick}
                className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 border border-blue-200 rounded-md hover:bg-blue-100 transition-colors"
              >
                Edit Event
              </button>
              <button
                onClick={() => onDeleteEvent(event)}
                className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 border border-red-200 rounded-md hover:bg-red-100 transition-colors"
              >
                Delete Event
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default EventDetails; 