import { CourseData } from '@/types/ta-scheduler';

// Shared mock data for both filters and table
export const mockCourseData: CourseData[] = [
  { 
    course: 'COSC 499', 
    term: '2025S1', 
    section: 'LEC01', 
    tasRequested: 3, 
    tasAssigned: 2, 
    tasWithHeavyLoad: 1, 
    avgSectionsPerTA: 2.3, 
    courseStatus: 'Partially Assigned', 
    offeringId: '1', 
    totalHoursRequested: 18, 
    totalHoursAssigned: 12 
  },
  { 
    course: 'COSC 301', 
    term: '2025S1', 
    section: 'LAB01', 
    tasRequested: 2, 
    tasAssigned: 2, 
    tasWithHeavyLoad: 0, 
    avgSectionsPerTA: 1.8, 
    courseStatus: 'Assigned', 
    offeringId: '2', 
    totalHoursRequested: 10, 
    totalHoursAssigned: 10 
  },
  { 
    course: 'COSC 304', 
    term: '2025S1', 
    section: 'LEC01', 
    tasRequested: 2, 
    tasAssigned: 0, 
    tasWithHeavyLoad: 0, 
    avgSectionsPerTA: 0, 
    courseStatus: 'Unassigned', 
    offeringId: '3', 
    totalHoursRequested: 12, 
    totalHoursAssigned: 0 
  },
  { 
    course: 'COSC 310', 
    term: '2025S1', 
    section: 'LAB02', 
    tasRequested: 4, 
    tasAssigned: 3, 
    tasWithHeavyLoad: 2, 
    avgSectionsPerTA: 3.2, 
    courseStatus: 'Conflicts', 
    offeringId: '4', 
    totalHoursRequested: 20, 
    totalHoursAssigned: 15 
  },
  { 
    course: 'COSC 320', 
    term: '2025S1', 
    section: 'LEC01', 
    tasRequested: 1, 
    tasAssigned: 0, 
    tasWithHeavyLoad: 0, 
    avgSectionsPerTA: 0, 
    courseStatus: 'Unassigned', 
    offeringId: '5', 
    totalHoursRequested: 8, 
    totalHoursAssigned: 0 
  },
  { 
    course: 'MATH 200', 
    term: '2025S1', 
    section: 'LEC01', 
    tasRequested: 5, 
    tasAssigned: 5, 
    tasWithHeavyLoad: 3, 
    avgSectionsPerTA: 2.1, 
    courseStatus: 'Assigned', 
    offeringId: '6', 
    totalHoursRequested: 25, 
    totalHoursAssigned: 25 
  },
  { 
    course: 'PHYS 111', 
    term: '2025S1', 
    section: 'LAB01', 
    tasRequested: 3, 
    tasAssigned: 2, 
    tasWithHeavyLoad: 1, 
    avgSectionsPerTA: 1.5, 
    courseStatus: 'Partially Assigned', 
    offeringId: '7', 
    totalHoursRequested: 15, 
    totalHoursAssigned: 10 
  },
];
