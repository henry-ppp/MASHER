// Types for AssignTA modal components

export interface CourseMeeting {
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

export interface TAData {
  id: string;
  name: string;
  email: string;
  currentLoad: number;
  availableHours: number;
  qualification: string;
  preferences?: string[];
}

export interface Duty {
  id: string;
  name: string;
  hoursPerWeek: number;
  useSectionTime: boolean;
  meetingStart: Date | string;
  meetingEnd: Date | string;
}

export interface Assignment {
  taId: string;
  dutyName: string;
  hoursPerWeek: number;
  useCourseMeetingTime: boolean;
  meetingStart?: string;
  meetingEnd?: string;
}

export interface AssignTAModalProps {
  sectionMeetings: CourseMeeting[];
  onClose: () => void;
  onViewTADetail: (taId: string) => void;
  onAssign: (assignments: Assignment[]) => void;
  isOpen: boolean;
}

export interface Filters {
  minHours: number;
  maxHours: number;
  qualification: string;
  search: string;
} 