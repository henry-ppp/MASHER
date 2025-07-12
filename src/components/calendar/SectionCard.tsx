import React from 'react';
import { format } from 'date-fns';
import { BookOpenIcon, ClockIcon, MapPinIcon } from 'lucide-react';

interface CourseMeeting {
  id?: string;
  title: string;
  start: Date;
  end: Date;
  isCourseMeeting?: boolean;
  type?: string;
  description?: string;
  location?: string;
  dayOfWeek?: number;
}

interface SectionCardProps {
  meeting: CourseMeeting;
  onMeetingClick: (meeting: CourseMeeting) => void;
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

const getDayName = (dayOfWeek: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
};

const getMeetingTypeColor = (type?: string) => {
  switch (type?.toLowerCase()) {
    case 'lecture':
      return 'bg-blue-100 text-blue-800 border-blue-200';
    case 'lab':
      return 'bg-green-100 text-green-800 border-green-200';
    case 'tutorial':
      return 'bg-purple-100 text-purple-800 border-purple-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const SectionCard: React.FC<SectionCardProps> = ({ meeting, onMeetingClick }) => {
  return (
    <div
      key={meeting.id}
      onClick={() => onMeetingClick(meeting)}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 cursor-pointer hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 shadow-sm hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Header with icon and title */}
          <div className="flex items-center gap-2 mb-2">
            <BookOpenIcon className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900 text-lg">
              {meeting.title}
            </h4>
          </div>

          {/* Meeting type badge */}
          {meeting.type && (
            <div className={`inline-block px-2 py-1 rounded-full text-xs font-medium border ${getMeetingTypeColor(meeting.type)} mb-2`}>
              {meeting.type.charAt(0).toUpperCase() + meeting.type.slice(1)}
            </div>
          )}

          {/* Time and day information */}
          <div className="flex items-center gap-4 mb-2">
            <div className="flex items-center gap-1 text-blue-700">
              <ClockIcon className="w-4 h-4" />
              <span className="text-sm font-medium">
                {meeting.start && meeting.end
                  ? `${safeFormat(meeting.start, 'HH:mm')} - ${safeFormat(meeting.end, 'HH:mm')}`
                  : 'Time TBD'}
              </span>
            </div>
            {meeting.dayOfWeek !== undefined && (
              <div className="text-sm text-blue-600 font-medium">
                {getDayName(meeting.dayOfWeek)}
              </div>
            )}
          </div>

          {/* Location */}
          {meeting.location && (
            <div className="flex items-center gap-1 text-blue-600 mb-2">
              <MapPinIcon className="w-4 h-4" />
              <span className="text-sm">{meeting.location}</span>
            </div>
          )}

          {/* Description */}
          {meeting.description && (
            <p className="text-sm text-blue-700 mt-2 line-clamp-2">
              {meeting.description}
            </p>
          )}

          {/* Date */}
          <div className="text-xs text-blue-500 mt-2">
            {meeting.start && safeFormat(meeting.start, 'MMM dd, yyyy')}
          </div>
        </div>

        {/* Visual indicator */}
        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
      </div>
    </div>
  );
};

export default SectionCard; 