import React from 'react';
import { BookOpenIcon, ClockIcon, MapPinIcon, UserIcon } from 'lucide-react';

interface SectionDetailsProps {
  meeting: any;
}

const getDayName = (dayOfWeek: number): string => {
  const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  return days[dayOfWeek] || 'Unknown';
};

const formatTime = (time: string) => {
  if (!time) return '';
  const [h, m] = time.split(':');
  const date = new Date();
  date.setHours(Number(h), Number(m), 0, 0);
  return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
};

const labelClass = "block text-sm font-medium text-gray-700 mb-1";
const valueClass = "text-gray-800 min-h-[1.5em]";

const SectionDetails: React.FC<SectionDetailsProps> = ({ meeting }) => (
  <form className="space-y-4">
    {/* Title */}
    <div>
      <label className={labelClass}>Course & Title</label>
      <div className={valueClass + " flex items-center gap-2"}>
        <BookOpenIcon className="w-5 h-5 text-blue-600" />
        <span>
          {(meeting.courseSubject || '') + ' ' + (meeting.courseNumber || '')} - {meeting.courseTitle || meeting.title || 'Untitled Section'}
        </span>
      </div>
    </div>
    {/* Description */}
    {meeting.description && (
      <div>
        <label className={labelClass}>Description</label>
        <div className={valueClass}>{meeting.description}</div>
      </div>
    )}
    {/* Type */}
    {meeting.type && (
      <div>
        <label className={labelClass}>Type</label>
        <div className={valueClass}>{meeting.type.charAt(0).toUpperCase() + meeting.type.slice(1)}</div>
      </div>
    )}
    {/* Section */}
    <div>
      <label className={labelClass}>Section</label>
      <div className={valueClass}>{meeting.offeringSection || meeting.section || 'N/A'}</div>
    </div>
    {/* Day & Time */}
    <div>
      <label className={labelClass}>Day & Time</label>
      <div className={valueClass + " flex items-center gap-2"}>
        <ClockIcon className="w-4 h-4 text-blue-600" />
        <span>{getDayName(meeting.dayOfWeek)}</span>
        <span>
          {meeting.startTime && meeting.endTime
            ? `${formatTime(meeting.startTime)} - ${formatTime(meeting.endTime)}`
            : 'Time TBD'}
        </span>
      </div>
    </div>
    {/* Location */}
    {meeting.location && (
      <div>
        <label className={labelClass}>Location</label>
        <div className={valueClass + " flex items-center gap-2"}>
          <MapPinIcon className="w-4 h-4 text-blue-600" />
          <span>{meeting.location}</span>
        </div>
      </div>
    )}
    {/* Term */}
    <div>
      <label className={labelClass}>Term</label>
      <div className={valueClass}>
        {(meeting.termCode || '') + (meeting.termName ? ' - ' + meeting.termName : '')}
      </div>
    </div>
    {/* Instructor */}
    {meeting.instructor && (
      <div>
        <label className={labelClass}>Instructor</label>
        <div className={valueClass + " flex items-center gap-2"}>
          <UserIcon className="w-4 h-4 text-blue-600" />
          <span>{meeting.instructor}</span>
        </div>
      </div>
    )}
    {/* Notes */}
    {meeting.notes && (
      <div>
        <label className={labelClass}>Notes</label>
        <div className={valueClass}>{meeting.notes}</div>
      </div>
    )}
  </form>
);

export default SectionDetails; 