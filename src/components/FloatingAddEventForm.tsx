'use client';

import React, { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import DateRangePicker from './DateRangePicker';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

interface FloatingAddEventFormProps {
  isOpen: boolean;                    // Controls whether the form is visible
  onClose: () => void;               // Callback to close the form
  onSave: (event: CalendarEvent) => void; // Callback to save the new event
  buttonRef: React.RefObject<HTMLButtonElement>; // Reference to the trigger button for positioning
}

/**
 * FloatingAddEventForm Component
 * 
 * A floating form that appears below the "Add Event" button to create new calendar events.
 * Features include:
 * - Event title input
 * - Date range selection with a custom date picker
 * - Form validation
 * - Click outside to close functionality
 * - Proper positioning relative to the trigger button
 */
export const FloatingAddEventForm: React.FC<FloatingAddEventFormProps> = ({ 
  isOpen, 
  onClose, 
  onSave,
  buttonRef 
}) => {
  const [title, setTitle] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // This Effect detects when the click happens and closes the form if the click is outside of the form and button
    const handleClickOutside = (event: MouseEvent) => {
      if (formRef.current && !formRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, buttonRef]);

  const handleDateRangeSelect = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
    // Keep the date picker open for reselection - don't close it
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title && startDate && endDate) {
      onSave({
        id: Date.now().toString(),
        title,
        start: startDate,
        end: endDate,
      });
      setTitle('');
      setStartDate(null);
      setEndDate(null);
      setShowDatePicker(false);
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div 
      ref={formRef}
      className="absolute top-full mt-2 right-0 bg-white border border-gray-300 rounded-lg shadow-lg p-4 w-full sm:w-80 z-50"
    >
      <h3 className="text-lg font-semibold mb-4">Add New Event</h3>
      <form onSubmit={handleSubmit}>
        <div className="mb-4">
          <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">
            Title
          </label>
          <input
            type="text"
            id="title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>
        
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date Range
          </label>
          <button
            type="button"
            onClick={() => setShowDatePicker(!showDatePicker)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md text-left focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            {startDate && endDate 
              ? `${format(startDate, 'MMM dd, yyyy')} - ${format(endDate, 'MMM dd, yyyy')}`
              : 'Select date range'
            }
          </button>
          
          {/* Date Range Picker Component */}
          {showDatePicker && (
            <div className="mt-2 flex justify-center">
              <DateRangePicker onDateRangeSelect={handleDateRangeSelect} />
            </div>
          )}
        </div>
        
        <div className="flex flex-col sm:flex-row justify-end space-y-2 sm:space-y-0 sm:space-x-2">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
          >
            Cancel
          </button>
          
          <button
            type="submit"
            className="w-full sm:w-auto px-4 py-2 text-sm font-medium text-white bg-blue-500 border border-blue-500 rounded-md hover:bg-blue-600"
          >
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default FloatingAddEventForm; 