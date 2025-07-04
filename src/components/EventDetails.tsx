'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';
import { Trash2Icon, PencilIcon } from 'lucide-react';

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

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface EventDetailsProps {
  onSave: (event: CalendarEvent) => void;
  onCancel: () => void;
  preFilledDates?: { start: Date; end: Date } | null;
  preFilledEvent?: CalendarEvent | null;
  onTitleChange?: (title: string) => void;
  readOnly?: boolean;
  onEdit?: (event: CalendarEvent) => void;
  onDelete?: (event: CalendarEvent) => void;
}

const EventDetails: React.FC<EventDetailsProps> = ({ onSave, onCancel, preFilledDates, preFilledEvent, onTitleChange, readOnly, onEdit, onDelete }) => {
  const [title, setTitle] = useState(preFilledEvent ? preFilledEvent.title : 'New Event');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showDateInfo, setShowDateInfo] = useState(false);

  // Update dates when preFilledDates or preFilledEvent changes
  React.useEffect(() => {
    if (preFilledEvent) {
      setTitle(preFilledEvent.title);
      setStartDate(preFilledEvent.start);
      setEndDate(preFilledEvent.end);
    } else if (preFilledDates) {
      setStartDate(preFilledDates.start);
      setEndDate(preFilledDates.end);
    }
  }, [preFilledDates, preFilledEvent]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (onTitleChange) {
      onTitleChange(newTitle);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title) {
      onSave({
        id: preFilledEvent?.id ?? (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)),
        title,
        start: startDate ?? undefined,
        end: endDate ?? undefined,
      });
      setTitle('');
      setStartDate(null);
      setEndDate(null);
    }
  };

  // For display in the form or details
  const displayEndDate = startDate && endDate ? getDisplayEndDate(startDate, endDate) : endDate;

  const handleDateInfo = () => {
    setShowDateInfo(true);
    setTimeout(() => setShowDateInfo(false), 2500);
  };

  return (
    <div className="space-y-4 relative bg-gray">
      <form onSubmit={handleSubmit} className="space-y-4">
        {readOnly && (onEdit || onDelete) && (
          <div className="absolute top-0 right-0 flex gap-2 p-2">
            {onDelete && (
              <button
                onClick={() => preFilledEvent && onDelete(preFilledEvent)}
                className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
                title="Delete event"
              >
                <Trash2Icon className="w-4 h-4" />
              </button>
            )}
            {onEdit && (
              <button
                onClick={() => preFilledEvent && onEdit(preFilledEvent)}
                className="text-blue-500 hover:text-blue-700 text-sm font-bold ml-2"
                title="Edit event"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
        <h3 className="text-base font-semibold mb-4">
          {readOnly ? (
            <span>{title}</span>
          ) : (
            <input
              type="text"
              id="title"
              value={title}
              onChange={handleTitleChange}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          )}
        </h3>
        <div>
          <label htmlFor="startDate" className="block text-sm font-medium text-gray-700 mb-1">
            Start Date
          </label>
          <div
            className={`w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-800${!readOnly ? ' cursor-pointer hover:bg-gray-100' : ''}`}
            tabIndex={!readOnly ? 0 : undefined}
            onClick={!readOnly ? handleDateInfo : undefined}
            onFocus={!readOnly ? handleDateInfo : undefined}
          >
            {startDate ? format(startDate, 'yyyy-MM-dd') : <span className="text-gray-400">No date selected</span>}
          </div>
        </div>
        <div>
          <label htmlFor="endDate" className="block text-sm font-medium text-gray-700 mb-1">
            End Date
          </label>
          <div
            className={`w-full px-3 py-2 border border-gray-200 rounded-md bg-gray-50 text-gray-800${!readOnly ? ' cursor-pointer hover:bg-gray-100' : ''}`}
            tabIndex={!readOnly ? 0 : undefined}
            onClick={!readOnly ? handleDateInfo : undefined}
            onFocus={!readOnly ? handleDateInfo : undefined}
          >
            {displayEndDate ? format(displayEndDate, 'yyyy-MM-dd') : <span className="text-gray-400">No date selected</span>}
          </div>
        </div>
        {showDateInfo && !readOnly && (
          <div className="mt-2 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2 transition-opacity duration-300">
            Select dates by dragging on the calendar.
          </div>
        )}
        {!readOnly && (
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-blue-500 rounded-md hover:bg-blue-600"
            >
              Save
            </button>
          </div>
        )}
      </form>
    </div>
  );
};

export default EventDetails; 