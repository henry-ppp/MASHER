'use client';

import React, { useState } from 'react';
import { format } from 'date-fns';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface AddEventFormProps {
  onSave: (event: CalendarEvent) => void;
  onCancel: () => void;
  preFilledDates?: { start: Date; end: Date } | null;
  onTitleChange?: (title: string) => void;
}

export const AddEventForm: React.FC<AddEventFormProps> = ({ onSave, onCancel, preFilledDates, onTitleChange }) => {
  const [title, setTitle] = useState('New Event');
  const [startDate, setStartDate] = useState(
    preFilledDates ? preFilledDates.start.toISOString().split('T')[0] : ''
  );
  const [endDate, setEndDate] = useState(
    preFilledDates ? preFilledDates.end.toISOString().split('T')[0] : ''
  );
  const [showDateMessage, setShowDateMessage] = useState(false);

  // Update dates when preFilledDates changes
  React.useEffect(() => {
    if (preFilledDates) {
      setStartDate(preFilledDates.start.toISOString().split('T')[0]);
      setEndDate(preFilledDates.end.toISOString().split('T')[0]);
    }
  }, [preFilledDates]);

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (onTitleChange) {
      onTitleChange(newTitle);
    }
  };

  const handleDateInputClick = () => {
    setShowDateMessage(true);
    setTimeout(() => setShowDateMessage(false), 3000); // Hide after 3 seconds
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && startDate && endDate) {
      onSave({
        id: Date.now().toString(),
        title,
        start: new Date(startDate),
        end: new Date(endDate),
      });
      setTitle('');
      setStartDate('');
      setEndDate('');
    }
  };

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-semibold mb-4">Add New Event</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={handleTitleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        <div>
          <label htmlFor="dateRange" className="block text-sm font-medium text-gray-700 mb-1">
            Date Range
          </label>
          <input
            type="text"
            id="dateRange"
            value={startDate && endDate ? `${format(new Date(startDate), 'MMMM d, yyyy')} - ${format(new Date(endDate), 'MMMM d, yyyy')}` : ''}
            readOnly
            onClick={handleDateInputClick}
            className="w-full px-3 py-2 border border-gray-300 rounded-md bg-gray-50 cursor-pointer hover:bg-gray-100"
            placeholder="Click to select date range from calendar"
          />
          {showDateMessage && (
            <p className="text-sm text-blue-600 mt-1">
              Drag on calendar to select dates
            </p>
          )}
        </div>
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
      </form>
    </div>
  );
};

export default AddEventForm; 