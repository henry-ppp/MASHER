import React from 'react';
import { format } from 'date-fns';
import { Trash2Icon, PencilIcon } from 'lucide-react';

interface CalendarEvent {
  id?: string;
  title: string;
  start: Date;
  end: Date;
}

interface EventCardProps {
  event: CalendarEvent;
  onEventClick: (event: CalendarEvent | any[]) => void;
  onDelete: (event: CalendarEvent) => void;
  onEdit?: (event: CalendarEvent) => void;
  isScheduled?: boolean;
}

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

export const EventCard: React.FC<EventCardProps> = ({ event, onEventClick, onDelete, onEdit, isScheduled }) => (
  <div
    key={event.id}
    onClick={() => onEventClick(event)}
    className={
      isScheduled
        ? 'bg-blue-50 border border-blue-200 rounded-lg p-3 cursor-pointer hover:bg-blue-100 transition-colors'
        : 'bg-gray-50 border border-gray-200 rounded-lg p-3 cursor-pointer hover:bg-gray-100 transition-colors'
    }
  >
    <div className="flex justify-between items-start">
      <div className="flex-1">
        <h4 className={isScheduled ? 'font-medium text-blue-900' : 'font-medium text-gray-900'}>{event.title}</h4>
        <p className={isScheduled ? 'text-sm text-blue-700' : 'text-sm text-gray-600'}>
          {isScheduled && event.start && event.end
            ? `${safeFormat(event.start, 'MMM dd, yyyy')} - ${safeFormat(event.end, 'MMM dd, yyyy')}`
            : 'No date assigned'}
        </p>
      </div>
      <button
        onClick={e => {
          e.stopPropagation();
          onDelete(event);
        }}
        className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
        title="Delete event"
      >
        <Trash2Icon className="w-4 h-4" />
      </button>
      {onEdit && (
        <button
          onClick={e => {
            e.stopPropagation();
            onEdit(event);
          }}
          className="text-blue-500 hover:text-blue-700 text-sm font-bold ml-2"
          title="Edit event"
        >
          <PencilIcon className="w-4 h-4" />
        </button>
      )}
    </div>
  </div>
);

export default EventCard; 