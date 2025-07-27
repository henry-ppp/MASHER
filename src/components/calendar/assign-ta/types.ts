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
  applicationId?: string; // Add application ID for unique identification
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

// New types for detailed TA application data
export interface ApplicationData {
  id: string;
  taApplicationId: string;
  termId: string;
  
  // Basic Information
  studentNumber: string;
  
  // Academic Profile
  programLevel: 'undergraduate' | 'graduate';
  yearStanding: string;
  major: string;
  gpa?: number;
  percentage?: number;
  department?: string;
  
  // Domain & Course Preferences
  preferredDomains?: string[];
  preferredTerms?: string[];
  preferredCourses?: string[];
  coursePriorities?: string[];
  courseDisplayNames?: string[];
  
  // Previous Experience
  taSummary: string;
  skills?: string[];
  qualifications?: string[];
  relevantCourses?: string[];
  teachingExperience?: string;
  
  // Metadata
  status: 'draft' | 'submitted' | 'reviewed';
  createdAt: string;
  updatedAt: string;
  submittedAt?: string;
}

export interface DetailedTAData extends TAData {
  applicationData?: ApplicationData;
  // Additional fields from existing schema
  totalAssignedHours?: number;
  applicationId?: string;
} 

export interface AssignedTA {
  id: string;
  name: string;
  email: string;
  assignedHours: number;
  dutyName?: string;
} 