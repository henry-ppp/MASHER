export interface CourseData {
  id: string;
  course: string;
  term: string;
  section: string;
  tasRequested: number;
  tasAssigned: number;
  tasWithHeavyLoad: number;
  avgSectionsPerTA: number;
  courseStatus: 'Assigned' | 'Partially Assigned' | 'Over Assigned' | 'Unassigned' | 'Conflicts' | 'Instructor not assigned' | 'Pending TA request';
  offeringId?: string;
  totalHoursRequested?: number;
  totalHoursAssigned?: number;
  instructorAssigned?: boolean;
  hasTARequest?: boolean;
}

export interface Filters {
  course: string;
  term: string;
  heavyLoad: boolean;
  conflict: boolean;
  status: {
    assigned: boolean;
    partiallyAssigned: boolean;
    overAssigned: boolean;
    unassigned: boolean;
    instructorNotAssigned: boolean;
    pendingTARequest: boolean;
    conflicts: boolean;
  };
}

export interface TermSummary {
  totalTAs: number;
  avgAssign: string;
  unassigned: number;
  heavy: number;
} 