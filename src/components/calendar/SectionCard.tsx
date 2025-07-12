import React from 'react';
import { format } from 'date-fns';
import { BookOpenIcon, ClockIcon, MapPinIcon } from 'lucide-react';

interface CourseMeeting {
  id?: string;
  offeringId?: string;
  title?: string;
  courseTitle?: string;
  start?: Date;
  end?: Date;
  startTime?: string;
  endTime?: string;
  isCourseMeeting?: boolean;
  type?: string;
  description?: string;
  location?: string;
  dayOfWeek?: number;
  offeringSection?: string;
  section?: string;
  termCode?: string;
  termName?: string;
  instructor?: string;
}

interface SectionCardProps {
  meetings: CourseMeeting[];
  onMeetingClick: (meetings: CourseMeeting[]) => void;
}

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
    case 'section':
      return 'bg-indigo-100 text-indigo-800 border-indigo-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

const formatTime = (time?: string) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  const date = new Date();
  date.setHours(Number(h), Number(m), 0, 0);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

export const SectionCard: React.FC<SectionCardProps> = ({ meetings, onMeetingClick }) => {
  const first = meetings[0];
  const title = first.courseTitle || first.title || 'Untitled Section';
  const section = first.offeringSection || first.section || '';
  const term = (first.termCode || '') + (first.termName ? ' - ' + first.termName : '');
  const instructor = first.instructor;

  return (
    <div
      key={first.offeringId || first.id || `${first.courseTitle}-${section}`}
      onClick={() => onMeetingClick(meetings)}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 cursor-pointer hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 shadow-sm hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Header with icon and title */}
          <div className="flex items-center gap-2 mb-2">
            <BookOpenIcon className="w-5 h-5 text-blue-600" />
            <h4 className="font-semibold text-blue-900 text-lg">
              {title}
              {section && (
                <span className="ml-2 text-xs text-blue-700 font-normal">{section}</span>
              )}
            </h4>
          </div>
          {/* Term and instructor */}
          <div className="text-xs text-blue-700 mb-2">
            {term && <span className="mr-2">{term}</span>}
            {instructor && <span>Instructor: {instructor}</span>}
          </div>
          {/* Meeting times list */}
          <ul className="mt-2 space-y-1">
            {meetings.map((m, idx) => (
              <li key={m.id || idx} className="flex items-center gap-2 text-blue-800 text-sm">
                <ClockIcon className="w-4 h-4 text-blue-600" />
                <span>{getDayName(m.dayOfWeek ?? -1)}</span>
                <span>
                  {m.startTime && m.endTime
                    ? `${formatTime(m.startTime)} - ${formatTime(m.endTime)}`
                    : 'Time TBD'}
                </span>
                {m.type && (
                  <span className={`ml-2 px-2 py-0.5 rounded-full text-xs font-medium border ${getMeetingTypeColor(m.type)}`}>Section</span>
                )}
                {m.location && (
                  <span className="ml-2 text-xs text-blue-600">[{m.location}]</span>
                )}
              </li>
            ))}
          </ul>
        </div>
        {/* Visual indicator */}
        <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 mt-1"></div>
      </div>
    </div>
  );
};

export default SectionCard; 