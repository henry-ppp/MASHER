export interface CourseData {
  id: string;
  course: string;
  term: string;
  section: string;
  tasRequested: number;
  tasAssigned: number;
  tasWithHeavyLoad: number;
  avgSectionsPerTA: number;
  courseStatus: 'Assigned' | 'Partially Assigned' | 'Unassigned' | 'Conflicts';
  offeringId?: string;
  totalHoursRequested?: number;
  totalHoursAssigned?: number;
}

export interface Filters {
  course: string;
  term: string;
  heavyLoad: boolean;
  conflict: boolean;
  status: {
    assigned: boolean;
    partiallyAssigned: boolean;
    unassigned: boolean;
    conflicts: boolean;
  };
}

export interface TermSummary {
  totalTAs: number;
  avgAssign: string;
  unassigned: number;
  heavy: number;
} 