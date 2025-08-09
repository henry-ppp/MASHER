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
  // Use the real offeringId for sectionKey
  const sectionKey = firstMeeting.offeringId || firstMeeting.id || '';

  // --- Assign TA logic (moved from SectionDuties) ---
  const [showAddDuty, setShowAddDuty] = React.useState(false);
  const [newDuty, setNewDuty] = React.useState({
    dutyName: '',
    time: '',
    applicationId: '',
    hours: ''
  });
  const [applications, setApplications] = React.useState<any[]>([]);
  const [assignLoading, setAssignLoading] = React.useState(false);
  const [assignError, setAssignError] = React.useState<string | null>(null);
  const isAssignDisabled = !newDuty.dutyName || !newDuty.time || !newDuty.applicationId || !newDuty.hours;

  React.useEffect(() => {
    if (!showAddDuty) return;
    setAssignLoading(true);
    setAssignError(null);
    fetch(`/api/calendar/courses/applications?offeringId=${sectionKey}`)
      .then(res => res.json())
      .then(data => {
        setApplications(data);
        setAssignLoading(false);
      })
      .catch(err => {
        setAssignError('Failed to load TA applications');
        setAssignLoading(false);
      });
  }, [showAddDuty, sectionKey]);

  const handleAssignDuty = async () => {
    setAssignLoading(true);
    setAssignError(null);
    try {
      const app = applications.find(a => a.applicationId === newDuty.applicationId);
      if (!app) throw new Error('TA application not found');
      const res = await fetch(`/api/calendar/courses/duties`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          applicationId: app.applicationId,
          offeringId: sectionKey,
          dutyName: newDuty.dutyName,
          assignedHours: Number(newDuty.hours),
          useCourseMeetingTime: newDuty.time === 'Same as section',
        })
      });
      if (!res.ok) throw new Error('Failed to assign duty');
      setShowAddDuty(false);
      setNewDuty({ dutyName: '', time: '', applicationId: '', hours: '' });
    } catch (err) {
      setAssignError('Failed to assign duty');
    }
    setAssignLoading(false);
  };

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
      {isAdminOrScheduler && (
        <div className="space-y-3">
          {/*
          {!showAddDuty ? (
            <div className="flex justify-end mb-2">
              <button
                type="button"
                className="w-full border bg-blue-50 px-4 py-2 rounded-lg text-blue-800 font-semibold shadow-sm hover:bg-blue-100 transition flex items-center justify-center"
                onClick={() => setShowAddDuty(true)}
              >
                <PlusIcon className="w-5 h-5 mr-2" />
                Assign TA
              </button>
            </div>
          ) : (
            <div className="p-3 border rounded-lg bg-blue-50 w-full flex flex-col items-stretch mb-2">
              <div className="flex flex-col gap-y-2 w-full">
                <div className="flex flex-col w-full">
                  <label className="text-xs text-gray-600 mb-1">TA Duty</label>
                  <input
                    type="text"
                    className="border rounded px-2 py-1 w-full min-w-0"
                    placeholder="Enter duty"
                    value={newDuty.dutyName}
                    onChange={e => setNewDuty(d => ({ ...d, dutyName: e.target.value }))}
                  />
                </div>
                <div className="flex flex-col w-full">
                  <label className="text-xs text-gray-600 mb-1">Time</label>
                  <select
                    className="border rounded px-2 py-1 w-full min-w-0"
                    value={newDuty.time}
                    onChange={e => setNewDuty(d => ({ ...d, time: e.target.value }))}
                  >
                    <option value="" disabled>Select time</option>
                    <option value="Same as section">Same as section</option>
                    <option value="Flexible">Flexible</option>
                  </select>
                </div>
                <div className="flex flex-col w-full">
                  <label className="text-xs text-gray-600 mb-1">TA Name</label>
                  <div className="flex flex-row items-center gap-x-2">
                    <button type="button" className="p-1 rounded hover:bg-blue-100" title="Find TAs available for this schedule">
                      <RefreshCwIcon className="w-4 h-4 text-blue-600" />
                    </button>
                    <select
                      className="border rounded px-2 py-1 w-full min-w-0"
                      value={newDuty.applicationId}
                      onChange={e => setNewDuty(d => ({ ...d, applicationId: e.target.value }))}
                    >
                      <option value="" disabled>Select TA</option>
                      {applications.map(app => (
                        <option key={app.applicationId} value={app.applicationId}>{app.name}</option>
                      ))}
                    </select>
                    <button type="button" className="p-1 rounded hover:bg-gray-200" title="View TA Details">
                      <EyeIcon className="w-4 h-4 text-blue-700" />
                    </button>
                  </div>
                </div>
                <div className="flex flex-row items-end gap-x-2 w-full">
                  <div className="flex flex-col w-full max-w-xs">
                    <label className="text-xs text-gray-600 mb-1">TA Hours</label>
                    <input
                      type="number"
                      className="border rounded px-2 py-1 w-full min-w-0"
                      placeholder="0"
                      min={0}
                      value={newDuty.hours}
                      onChange={e => setNewDuty(d => ({ ...d, hours: e.target.value }))}
                    />
                  </div>
                </div>
                <div className="flex flex-row justify-end gap-2 mt-2">
                  <button
                    type="button"
                    className="bg-blue-600 text-white px-4 py-1 rounded hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                    disabled={isAssignDisabled || assignLoading}
                    onClick={handleAssignDuty}
                  >
                    Assign
                  </button>
                  <button type="button" className="px-3 py-1 rounded border border-gray-300 bg-white hover:bg-gray-100 text-gray-700" onClick={() => setShowAddDuty(false)}>
                    Cancel
                  </button>
                </div>
                {assignError && <div className="text-red-500 text-xs mt-1">{assignError}</div>}
              </div>
            </div>
          )}
          */}
        </div>
      )}
      <SectionDuties sectionKey={sectionKey} isAdminOrScheduler={isAdminOrScheduler} />
    </form>
  );
};

export default SectionDetails; 