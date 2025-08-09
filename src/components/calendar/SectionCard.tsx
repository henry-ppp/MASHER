'use client';

import React from 'react';
import { format } from 'date-fns';
import { BookOpenIcon, ClockIcon, MapPinIcon, UsersIcon, UserPlusIcon } from 'lucide-react';
import AssignTAModal from './AssignTAModal';
import { useRouter, usePathname } from 'next/navigation';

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
  courseSubject?: string;
  courseNumber?: string;
}

interface Duty {
  id: string;
  dutyName: string;
  assignedHours: number;
  ta: { name: string; email?: string; id: string };
  status?: string;
}

interface SectionCardProps {
  meetings: CourseMeeting[];
  onMeetingClick: (meetings: CourseMeeting[]) => void;
  onEdit?: (meetings: CourseMeeting[]) => void;
  onDelete?: (meetings: CourseMeeting[]) => void;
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

export const SectionCard: React.FC<SectionCardProps> = ({ meetings, onMeetingClick, onEdit, onDelete }) => {
  const [showAssignModal, setShowAssignModal] = React.useState(false);

  const first = meetings[0];
  const title = first.courseTitle || first.title || 'Untitled Section';
  const courseCode = first.courseSubject && first.courseNumber ? `${first.courseSubject} ${first.courseNumber}` : '';
  const section = first.offeringSection || first.section || '';
  const term = (first.termCode || '') + (first.termName ? ' - ' + first.termName : '');
  const instructor = first.instructor;
  const offeringId = first.offeringId;

  const router = useRouter();
  const pathname = usePathname();

  const [userRoles, setUserRoles] = React.useState<string[]>([]);
  const [assignedTAs, setAssignedTAs] = React.useState<Duty[]>([]);
  const [loadingTAs, setLoadingTAs] = React.useState(false);

  React.useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    setUserRoles(user.roles || []);
  }, []);

  // Fetch assigned TAs for this section
  React.useEffect(() => {
    if (!offeringId) return;
    
    setLoadingTAs(true);
    fetch(`/api/calendar/courses/duties?offeringId=${offeringId}`)
      .then(res => res.json())
      .then(data => {
        setAssignedTAs(data);
        setLoadingTAs(false);
      })
      .catch(err => {
        console.error('Failed to fetch TA duties:', err);
        setLoadingTAs(false);
      });
  }, [offeringId]);

  const isAdminOrScheduler = userRoles.includes('admin') || userRoles.includes('ta_scheduler');
  const isOnTAAssigningPage = pathname === '/ta-assigning';

  // Get unique TA names
  const uniqueTAs = assignedTAs
    .filter(duty => duty.status === 'accepted' || duty.status === 'pending')
    .map(duty => duty.ta.name)
    .filter((name, index, arr) => arr.indexOf(name) === index);

  return (
    <div
      key={first.offeringId || first.id || `${first.courseTitle}-${section}`}
      onClick={() => onMeetingClick(meetings)}
      className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 cursor-pointer hover:from-blue-100 hover:to-indigo-100 transition-all duration-200 shadow-sm hover:shadow-md"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1">
          {/* Section label and number, left-aligned, bold, normal size */}
          <div className="font-bold text-blue-800 mb-1 text-sm">
            Section {section}
          </div>
          {/* Course code, bold and prominent */}
          {courseCode && (
            <div className="text-sm font-bold text-blue-900 mb-1">{courseCode}</div>
          )}
          {/* Course title, small and secondary */}
          {title && (
            <div className="text-sm text-blue-700 font-medium mb-1">{title}</div>
          )}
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
                  <span className="ml-2 text-xs text-blue-600">{m.location}</span>
                )}
              </li>
            ))}
          </ul>
          
          {/* Assigned TAs section */}
          <div className="mt-3 pt-2 border-t border-blue-200">
            <div className="flex items-center gap-2 text-xs text-blue-700 mb-1">
              <UsersIcon className="w-3 h-3" />
              <span className="font-medium">Assigned TAs:</span>
            </div>
            {loadingTAs ? (
              <div className="text-s text-blue-600">Loading...</div>
            ) : uniqueTAs.length > 0 ? (
              <div className="text-s text-blue-800">
                {uniqueTAs.join(', ')}
              </div>
            ) : (
              <div className="text-s text-blue-600 italic">No TAs assigned</div>
            )}
          </div>
        </div>
      </div>
      {isAdminOrScheduler && isOnTAAssigningPage && (
        <div className="mt-3 flex justify-center">
          <button
            onClick={e => {
              e.stopPropagation();
              // Instead of navigating away, open the inline Assign TA modal
              setShowAssignModal(true);
            }}
            className="flex items-center gap-2 bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white text-sm font-semibold px-4 py-2.5 rounded-lg shadow-md hover:shadow-lg transform hover:-translate-y-0.5 transition-all duration-200"
            title="Assign TA"
          >
            <UserPlusIcon className="w-4 h-4" />
            <span>Assign TA</span>
          </button>
        </div>
      )}
      {/* Assign TA Modal */}
      {showAssignModal && (
        <AssignTAModal
          isOpen={showAssignModal}
          sectionMeetings={meetings}
          onClose={() => setShowAssignModal(false)}
          onViewTADetail={(taId) => router.push(`/tas/${taId}`)}
          onAssign={(assignments) => {
            // TA assignment is already handled by the /api/ta-assigning/assign endpoint
            // No need to call the duties API again
            setShowAssignModal(false);
            // Optionally refresh the assigned TAs list
            // This could be done by refetching the duties or updating local state
          }}
        />
      )}
    </div>
  );
};

export default SectionCard; 