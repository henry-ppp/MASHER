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
  description?: string;
  type?: 'lecture' | 'lab' | 'office hours' | 'exam support' | 'other';
  location?: string;
  assignedTAs?: string[];
  status?: string;
  instructor?: string;
  createdBy?: string;
  notes?: string;
  start: Date;
  end: Date;
  onDelete?: (event: CalendarEvent) => void;
  isCourseMeeting?: boolean;
  meetingId?: string;
  offeringId?: string;
  dayOfWeek?: number;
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

const EventTypeOptions = [
  'lecture',
  'lab',
  'office hours',
  'exam support',
  'other',
];

const EventDetails: React.FC<EventDetailsProps> = ({ onSave, onCancel, preFilledDates, preFilledEvent, onTitleChange, readOnly, onEdit, onDelete }) => {
  const [title, setTitle] = useState(preFilledEvent ? preFilledEvent.title : 'New Event');
  const [description, setDescription] = useState(preFilledEvent?.description || '');
  const [type, setType] = useState<CalendarEvent['type']>(preFilledEvent?.type || 'lecture');
  const [location, setLocation] = useState(preFilledEvent?.location || '');
  const [assignedTAs, setAssignedTAs] = useState<string[]>(preFilledEvent?.assignedTAs || []);
  const [status, setStatus] = useState(preFilledEvent?.status || '');
  const [instructor, setInstructor] = useState(preFilledEvent?.instructor || '');
  const [createdBy, setCreatedBy] = useState(preFilledEvent?.createdBy || '');
  const [notes, setNotes] = useState(preFilledEvent?.notes || '');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [showDateInfo, setShowDateInfo] = useState(false);
  const [isTADragOver, setIsTADragOver] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // For external TA drop
  const handleTADrop = async (e: React.DragEvent<HTMLDivElement>) => {
    if (readOnly) return;
    setIsTADragOver(false);
    const taId = e.dataTransfer.getData('text/plain');
    if (!taId) return;
    // Fetch TA name from API (or cache)
    let taName = '';
    try {
      const res = await fetch('/api/calendar/tas');
      const tas = await res.json();
      const ta = tas.find((t: any) => t.id === taId);
      if (ta) taName = ta.name;
    } catch {}
    if (taName && !assignedTAs.includes(taName)) {
      setAssignedTAs(prev => [...prev, taName]);
    }
  };

  // Update dates and fields when preFilledDates or preFilledEvent changes
  React.useEffect(() => {
    if (preFilledEvent) {
      setTitle(preFilledEvent.title);
      setDescription(preFilledEvent.description || '');
      setType(preFilledEvent.type || 'lecture');
      setLocation(preFilledEvent.location || '');
      setAssignedTAs(preFilledEvent.assignedTAs || []);
      setStatus(preFilledEvent.status || '');
      setInstructor(preFilledEvent.instructor || '');
      setCreatedBy(preFilledEvent.createdBy || '');
      setNotes(preFilledEvent.notes || '');
      setStartDate(preFilledEvent.start ? new Date(preFilledEvent.start) : null);
      setEndDate(preFilledEvent.end ? new Date(preFilledEvent.end) : null);
    } else if (preFilledDates) {
      setStartDate(preFilledDates.start ? new Date(preFilledDates.start) : null);
      setEndDate(preFilledDates.end ? new Date(preFilledDates.end) : null);
    }
  }, [preFilledDates, preFilledEvent]);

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

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newTitle = e.target.value;
    setTitle(newTitle);
    if (onTitleChange) {
      onTitleChange(newTitle);
    }
  };

  const handleAssignedTAsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setAssignedTAs(e.target.value.split(',').map(s => s.trim()).filter(Boolean));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate) {
      setError('Please select time for the event.');
      return;
    }
    setError(null);
    if (title) {
      onSave({
        id: preFilledEvent?.id ?? (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2)),
        title,
        description,
        type,
        location,
        assignedTAs,
        status,
        instructor,
        createdBy,
        notes,
        start: startDate ?? undefined,
        end: endDate ?? undefined,
      });
      setTitle('');
      setDescription('');
      setType('lecture');
      setLocation('');
      setAssignedTAs([]);
      setStatus('');
      setInstructor('');
      setCreatedBy('');
      setNotes('');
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
    <div
      className={`space-y-4 relative bg-gray transition-colors ${isTADragOver && !readOnly ? 'ring-2 ring-blue-400 bg-blue-50' : ''}`}
      onDragOver={e => {
        if (!readOnly) {
          e.preventDefault();
          setIsTADragOver(true);
        }
      }}
      onDragLeave={e => {
        if (!readOnly) setIsTADragOver(false);
      }}
      onDrop={handleTADrop}
    >
      {/* Course Meeting Indicator */}
      {preFilledEvent?.isCourseMeeting && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
          <div className="flex items-center gap-2 text-blue-800">
            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
            <span className="font-medium">Course Meeting</span>
          </div>
          <p className="text-sm text-blue-600 mt-1">
            This is a recurring course meeting. Course meetings cannot be edited or deleted.
          </p>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        {readOnly && (onEdit || onDelete) && !preFilledEvent?.isCourseMeeting && (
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
        <div>
        <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-1">Title</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{title || <span className="text-gray-400">No Title</span>}</div>
          ) : (
            <input
            type="text"
            id="title"
            value={title}
            onChange={handleTitleChange}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
            placeholder="Event Title"
          />
          )}
        </div>
        {/* Event Description */}
        <div>
          <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-1">Description</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{description || <span className="text-gray-400">No description</span>}</div>
          ) : (
            <textarea
              id="description"
              value={description}
              onChange={e => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Event Description"
            />
          )}
        </div>
        {/* Event time */}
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
            {startDate ? safeFormat(startDate, 'yyyy-MM-dd') : <span className="text-gray-400">No date selected</span>}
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
            {displayEndDate ? safeFormat(displayEndDate, 'yyyy-MM-dd') : <span className="text-gray-400">No date selected</span>}
          </div>
        </div>
        {showDateInfo && !readOnly && (
          <div className="mt-2 text-sm text-blue-700 bg-blue-50 border border-blue-200 rounded px-3 py-2 transition-opacity duration-300">
            Select time by dragging on the calendar.
          </div>
        )}
        {error && (
          <div className="mt-2 text-sm text-red-600 bg-red-50 border border-red-200 rounded px-3 py-2 transition-opacity duration-300">
            {error}
          </div>
        )}
        
        {/* Event Type */}
        <div>
          <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-1">Event Type</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{type}</div>
          ) : (
            <select
              id="type"
              value={type}
              onChange={e => setType(e.target.value as CalendarEvent['type'])}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {EventTypeOptions.map(opt => (
                <option key={opt} value={opt}>{opt.charAt(0).toUpperCase() + opt.slice(1)}</option>
              ))}
            </select>
          )}
        </div>

        {/* Event Location */}
        <div>
          <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-1">Location</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{location || <span className="text-gray-400">No location</span>}</div>
          ) : (
            <input
              type="text"
              id="location"
              value={location}
              onChange={e => setLocation(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Event Location"
            />
          )}
        </div>

        {/* Assigned TAs */}
        <div>
          <label htmlFor="assignedTAs" className="block text-sm font-medium text-gray-700 mb-1">Assigned TAs</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{assignedTAs.length > 0 ? assignedTAs.join(', ') : <span className="text-gray-400">None</span>}</div>
          ) : (
            <div
              id="assignedTAs"
              className="w-full px-3 py-2 border rounded-md min-h-[2.5em] flex flex-wrap gap-2 items-center bg-gray-50 text-gray-800 transition-colors border-gray-300"
            >
              {assignedTAs.length > 0 ? (
                assignedTAs.map(ta => (
                  <span key={ta} className="bg-blue-100 text-blue-800 rounded px-2 py-1 text-xs font-medium mr-1 mb-1">
                    {ta}
                  </span>
                ))
              ) : (
                <span className="text-gray-400">Drop a TA here or type names...</span>
              )}
              <input
                type="text"
                value={assignedTAs.join(', ')}
                onChange={handleAssignedTAsChange}
                className="flex-1 min-w-[120px] px-1 py-1 border-none bg-transparent focus:outline-none text-sm"
                placeholder="Comma-separated TA names"
                style={{ minWidth: 0 }}
              />
            </div>
          )}
        </div>

        {/* Event Status */}
        <div>
          <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">Event Status</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{status || <span className="text-gray-400">No status</span>}</div>
          ) : (
            <input
              type="text"
              id="status"
              value={status}
              onChange={e => setStatus(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Event Status"
            />
          )}
        </div>

        {/* Instructor */}
        <div>
          <label htmlFor="instructor" className="block text-sm font-medium text-gray-700 mb-1">Instructor</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{instructor || <span className="text-gray-400">No instructor</span>}</div>
          ) : (
            <input
              type="text"
              id="instructor"
              value={instructor}
              onChange={e => setInstructor(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Instructor Name"
            />
          )}
        </div>

        {/* Created By */}
        <div>
          <label htmlFor="createdBy" className="block text-sm font-medium text-gray-700 mb-1">Created By</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{createdBy || <span className="text-gray-400">Unknown</span>}</div>
          ) : (
            <input
              type="text"
              id="createdBy"
              value={createdBy}
              onChange={e => setCreatedBy(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Creator Name"
            />
          )}
        </div>

        {/* Notes/Comments */}
        <div>
          <label htmlFor="notes" className="block text-sm font-medium text-gray-700 mb-1">Notes/Comments</label>
          {readOnly || preFilledEvent?.isCourseMeeting ? (
            <div className="text-gray-800 min-h-[1.5em]">{notes || <span className="text-gray-400">No notes</span>}</div>
          ) : (
            <textarea
              id="notes"
              value={notes}
              onChange={e => setNotes(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={2}
              placeholder="Notes or comments"
            />
          )}
        </div>

        {!readOnly && !preFilledEvent?.isCourseMeeting && (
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