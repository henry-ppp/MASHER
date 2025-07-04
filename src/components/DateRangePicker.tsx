'use client';

import React, { useState } from 'react';
import { format, isSameDay } from 'date-fns';
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-react';

interface DateRangePickerProps {
  onDateRangeSelect: (start: Date, end: Date) => void;
}

export const DateRangePicker: React.FC<DateRangePickerProps> = ({ 
  onDateRangeSelect 
}) => {
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [isSelectingEnd, setIsSelectingEnd] = useState(false);

  const handleDateClick = (date: Date) => {
    if (!startDate) {
      // First click - set start date
      setStartDate(date);
      setEndDate(date);
      setIsSelectingEnd(true);
    } else if (isSelectingEnd) {
      // Second click - set end date
      let finalStart = startDate;
      let finalEnd = date;
      
      if (date < startDate) {
        // If second date is before first date, swap them
        finalStart = date;
        finalEnd = startDate;
        setStartDate(date);
        setEndDate(startDate);
      } else {
        setEndDate(date);
      }
      setIsSelectingEnd(false);
      // Call the callback with the selected range
      onDateRangeSelect(finalStart, finalEnd);
    } else {
      // Starting a new selection
      setStartDate(date);
      setEndDate(date);
      setIsSelectingEnd(true);
    }
  };

  const isInRange = (date: Date) => {
    if (!startDate || !endDate) return false;
    return date >= startDate && date <= endDate;
  };

  const isStartDate = (date: Date) => !!startDate && isSameDay(date, startDate);
  const isEndDate = (date: Date) => !!endDate && isSameDay(date, endDate);

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const current = new Date(startDate);
    
    while (current <= lastDay || current.getDay() !== 0) {
      days.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return days;
  };

  const days = getDaysInMonth(currentMonth);

  return (
    <div className="bg-white border border-gray-300 rounded-lg shadow-lg p-4 w-80">
      <div className="flex justify-between items-center mb-4">
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1))}
          className="text-gray-500 hover:text-blue-500"
        >
          <ChevronLeftIcon className="w-4 h-4" />
        </button>
        <h3 className="text-lg font-semibold">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <button
          onClick={() => setCurrentMonth(new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1))}
          className="text-gray-500 hover:text-blue-500"
        >
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
      
      <div className="grid grid-cols-7 gap-1 mb-2">
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
          <div key={day} className="text-center text-sm font-medium text-gray-500 p-1">
            {day}
          </div>
        ))}
      </div>
      
      <div className="grid grid-cols-7 gap-1">
        {days.map((day, index) => {
          const isCurrentMonth = day.getMonth() === currentMonth.getMonth();
          const isSelected = isStartDate(day) || isEndDate(day);
          const isInSelectedRange = isInRange(day);
          
          return (
            <button
              key={index}
              onClick={() => handleDateClick(day)}
              className={`
                p-2 text-sm rounded-md transition-colors
                ${!isCurrentMonth ? 'text-gray-300' : 'text-gray-700 hover:bg-blue-100'}
                ${isSelected ? 'bg-blue-500 text-white' : ''}
                ${isInSelectedRange && !isSelected ? 'bg-blue-100' : ''}
              `}
            >
              {day.getDate()}
            </button>
          );
        })}
      </div>
      
      <div className="mt-4 text-sm text-gray-600">
        {startDate && (
          <div>Start: {format(startDate, 'MMM dd, yyyy')}</div>
        )}
        {endDate && startDate && !isSameDay(startDate, endDate) && (
          <div>End: {format(endDate, 'MMM dd, yyyy')}</div>
        )}
      </div>
    </div>
  );
};

export default DateRangePicker; 