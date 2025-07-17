import React from 'react';
import { BookOpenIcon, ClockIcon, MapPinIcon, UserIcon, CalendarIcon, Trash2Icon, PencilIcon, RefreshCwIcon, XIcon, CheckIcon, EyeIcon, PlusIcon } from 'lucide-react';
import SectionDuties from './SectionDuties';

interface SectionDetailsProps {
  meeting: any | any[];
  onEdit?: (meeting: any[]) => void;
  onDelete?: (meeting: any[]) => void;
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

const calculateTotalHoursPerWeek = (meetings: any[]): number => {
  let totalMinutes = 0;
  
  meetings.forEach(meeting => {
    if (meeting.startTime && meeting.endTime) {
      const [startHour, startMinute] = meeting.startTime.split(':').map(Number);
      const [endHour, endMinute] = meeting.endTime.split(':').map(Number);
      
      const startMinutes = startHour * 60 + startMinute;
      const endMinutes = endHour * 60 + endMinute;
      
      // Handle cases where end time is on the next day
      const duration = endMinutes >= startMinutes 
        ? endMinutes - startMinutes 
        : (24 * 60 - startMinutes) + endMinutes;
      
      totalMinutes += duration;
    }
  });
  
  return totalMinutes / 60; // Convert to hours
};

const labelClass = "block text-sm font-medium text-gray-700 mb-1";
const valueClass = "text-gray-800 min-h-[1.5em]";

const mockTAs = [
  { id: 1, name: 'Alice Brown' },
  { id: 2, name: 'Bob Wilson' },
  { id: 3, name: 'Carol Davis' },
];

const SectionDetails: React.FC<SectionDetailsProps> = ({ meeting, onEdit, onDelete }) => {
  // Handle both single meeting and array of meetings
  const meetings = Array.isArray(meeting) ? meeting : [meeting];
  const firstMeeting = meetings[0];
  
  if (!firstMeeting) {
    return <div className="text-gray-500">No meeting information available</div>;
  }

  const totalHoursPerWeek = calculateTotalHoursPerWeek(meetings);

  const [userRoles, setUserRoles] = React.useState<string[]>([]);
  React.useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);
  const isAdminOrScheduler = userRoles.includes('admin') || userRoles.includes('ta_scheduler');

  // --- Duty Items State (Persistent, per section) ---
  // Use a unique key for this section (offeringId or section)
  const sectionKey = `duties_${firstMeeting.offeringId || firstMeeting.section || firstMeeting.id || 'unknown'}`;

  return (
    <form className="space-y-4 relative">
      {/* Edit/Delete buttons for admin/scheduler */}
      {/*
      {isAdminOrScheduler && (onEdit || onDelete) && (
        <div className="absolute top-0 right-0 flex gap-2 p-2 z-10">
          {onDelete && (
            <button
              onClick={e => {
                e.preventDefault();
                onDelete(meetings);
              }}
              className="text-red-500 hover:text-red-700 text-sm font-bold ml-2"
              title="Delete section"
            >
              <Trash2Icon className="w-4 h-4" />
            </button>
          )}
          {onEdit && (
            <button
              onClick={e => {
                e.preventDefault();
                onEdit(meetings);
              }}
              className="text-blue-500 hover:text-blue-700 text-sm font-bold ml-2"
              title="Edit section"
            >
              <PencilIcon className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
      */}
      {/* Section (course + section) */}
      <div>
        <label className={labelClass}>Section</label>
        <div className={valueClass}>
          {(firstMeeting.courseSubject || '') + ' ' + (firstMeeting.courseNumber || '')}
          {firstMeeting.offeringSection || firstMeeting.section
            ? ' - ' + (firstMeeting.offeringSection || firstMeeting.section)
            : ''}
        </div>
      </div>
      {/* Title */}
      <div>
        <label className={labelClass}>Title</label>
        <div className={valueClass + " flex items-center gap-2"}>
          <span>{firstMeeting.courseTitle || firstMeeting.title || 'Untitled Section'}</span>
        </div>
      </div>
      {/* Description */}
      {firstMeeting.description && (
        <div>
          <label className={labelClass}>Description</label>
          <div className={valueClass}>{firstMeeting.description}</div>
        </div>
      )}
      {/* Type */}
      {firstMeeting.type && (
        <div>
          <label className={labelClass}>Type</label>
          <div className={valueClass}>{firstMeeting.type.charAt(0).toUpperCase() + firstMeeting.type.slice(1)}</div>
        </div>
      )}
      {/* Total Hours Per Week */}
      <div>
        <label className={labelClass}>Total Hours Per Week</label>
        <div className={valueClass + " flex items-center gap-2"}>
          <CalendarIcon className="w-4 h-4 text-blue-600" />
          <span>{totalHoursPerWeek.toFixed(1)} hours</span>
        </div>
      </div>
        {/* Term */}
      <div>
            <label className={labelClass}>Term</label>
            <div className={valueClass}>
            {(firstMeeting.termCode || '') + (firstMeeting.termName ? ' - ' + firstMeeting.termName : '')}
            </div>
      </div>
      {/* Meeting Times */}
      <div>
        <label className={labelClass}>Meeting Times</label>
        <div className={valueClass}>
          {meetings.map((m, idx) => (
            <div key={idx} className="flex items-center gap-2 mb-1">
              <ClockIcon className="w-4 h-4 text-blue-600" />
              <span>{getDayName(m.dayOfWeek)}</span>
              <span>
                {m.startTime && m.endTime
                  ? `${formatTime(m.startTime)} - ${formatTime(m.endTime)}`
                  : 'Time TBD'}
              </span>
            </div>
          ))}
        </div>
      </div>
      {/* Location */}
      {firstMeeting.location && (
        <div>
          <label className={labelClass}>Location</label>
          <div className={valueClass + " flex items-center gap-2"}>
            <MapPinIcon className="w-4 h-4 text-blue-600" />
            <span>{firstMeeting.location}</span>
          </div>
        </div>
      )}

      {/* Instructor */}
      {firstMeeting.instructor && (
        <div>
          <label className={labelClass}>Instructor</label>
          <div className={valueClass + " flex items-center gap-2"}>
            <UserIcon className="w-4 h-4 text-blue-600" />
            <span>{firstMeeting.instructor}</span>
          </div>
        </div>
      )}
      {/* Notes */}
      {firstMeeting.notes && (
        <div>
          <label className={labelClass}>Notes</label>
          <div className={valueClass}>{firstMeeting.notes}</div>
        </div>
      )}

      {/* Duty/TA Assignment Section */}
      <SectionDuties sectionKey={sectionKey} isAdminOrScheduler={isAdminOrScheduler} />
    </form>
  );
};

export default SectionDetails; 