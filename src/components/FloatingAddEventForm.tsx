'use client';

import React, { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import DateRangePicker from './DateRangePicker';

// Interface for calendar event data structure
interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
}

// Props interface for the FloatingAddEventForm component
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
  // Form state management
  const [title, setTitle] = useState('');                    // Event title input
  const [startDate, setStartDate] = useState<Date | null>(null); // Start date selection
  const [endDate, setEndDate] = useState<Date | null>(null);     // End date selection
  const [showDatePicker, setShowDatePicker] = useState(false);   // Controls date picker visibility
  
  // Refs for DOM manipulation
  const formRef = useRef<HTMLDivElement>(null); // Reference to the form container

  /**
   * Effect to handle clicking outside the form to close it
   * Adds/removes event listener based on form visibility
   */
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      // Check if click is outside both the form and the trigger button
      if (formRef.current && !formRef.current.contains(event.target as Node) &&
          buttonRef.current && !buttonRef.current.contains(event.target as Node)) {
        onClose();
      }
    };

    // Only add event listener when form is open
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    // Cleanup: remove event listener when component unmounts or form closes
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, onClose, buttonRef]);

  /**
   * Handles date range selection from the DateRangePicker component
   * @param start - Selected start date
   * @param end - Selected end date
   */
  const handleDateRangeSelect = (start: Date, end: Date) => {
    setStartDate(start);
    setEndDate(end);
    // Keep the date picker open for reselection - don't close it
  };

  /**
   * Handles form submission
   * Validates required fields and creates a new event
   * @param e - Form submission event
   */
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate that all required fields are filled
    if (title && startDate && endDate) {
      // Create new event with unique ID
      onSave({
        id: Date.now().toString(), // Simple unique ID generation
        title,
        start: startDate,
        end: endDate,
      });
      
      // Reset form state
      setTitle('');
      setStartDate(null);
      setEndDate(null);
      setShowDatePicker(false);
      onClose();
    }
  };

  // Don't render anything if form is not open
  if (!isOpen) return null;

  return (
    <div 
      ref={formRef}
      className="absolute top-full mt-2 right-0 bg-white border border-gray-300 rounded-lg shadow-lg p-4 w-96 z-50"
    >
      {/* Form Header */}
      <h3 className="text-lg font-semibold mb-4">Add New Event</h3>
      
      <form onSubmit={handleSubmit}>
        {/* Event Title Input */}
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
        
        {/* Date Range Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Date Range
          </label>
          {/* Date range button that toggles the date picker */}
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
        
        {/* Form Action Buttons */}
        <div className="flex justify-end space-x-2">
          {/* Cancel Button */}
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
          >
            Cancel
          </button>
          
          {/* Save Button */}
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

export default FloatingAddEventForm; 