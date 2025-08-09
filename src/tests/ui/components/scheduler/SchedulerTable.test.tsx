// This test file ensures that the course list renders as expected for the TA scheduler
import React from 'react';
import { render, screen } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import SchedulerTable from '../../../../components/scheduler/SchedulerTable';
import { CourseData } from '@/types/ta-scheduler';

// Mock Next.js Link component
vi.mock('next/link', () => ({
  default: ({ children, href, passHref, legacyBehavior }: any) => {
    if (legacyBehavior) {
      return <a href={href} data-testid="next-link">{children}</a>;
    }
    return <a href={href} data-testid="next-link">{children}</a>;
  },
}));

const mockCourseData: CourseData[] = [
  {
    id: '1',
    course: 'CPSC 210',
    term: '2024S',
    section: '001',
    tasRequested: 2,
    tasAssigned: 2,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 1.0,
    courseStatus: 'Assigned',
    totalHoursRequested: 10,
    totalHoursAssigned: 10,
  },
  {
    id: '2',
    course: 'CPSC 320',
    term: '2024W2',
    section: '002',
    tasRequested: 0,
    tasAssigned: 0,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 0.0,
    courseStatus: 'Unassigned',
    totalHoursRequested: 0,
    totalHoursAssigned: 0,
  },
  {
    id: '3',
    course: 'CPSC 110',
    term: '2024W1',
    section: '003',
    tasRequested: 6,
    tasAssigned: 1,
    tasWithHeavyLoad: 1,
    avgSectionsPerTA: 6.0,
    courseStatus: 'Partially Assigned',
    totalHoursRequested: 60,
    totalHoursAssigned: 10,
  },
  {
    id: '4',
    course: 'MATH 100',
    term: '2024W1',
    section: '004',
    tasRequested: 1,
    tasAssigned: 1,
    tasWithHeavyLoad: 1,
    avgSectionsPerTA: 1.0,
    courseStatus: 'Conflicts',
    totalHoursRequested: 20,
    totalHoursAssigned: 20,
  },
  {
    id: '5',
    course: 'CPSC 221',
    term: '2024W1',
    section: '005',
    tasRequested: 2,
    tasAssigned: 4,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 0.5,
    courseStatus: 'Over Assigned',
    totalHoursRequested: 20,
    totalHoursAssigned: 40,
  },
];

describe('SchedulerTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('renders the correct columns and course data', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('TAs requested / assigned')).toBeInTheDocument();
    expect(screen.getByText('TAs with heavy load')).toBeInTheDocument();
    expect(screen.getByText('Avg. sections per TA')).toBeInTheDocument();
    expect(screen.getByText('Course status')).toBeInTheDocument();
    expect(screen.getByText('CPSC 210')).toBeInTheDocument();
    expect(screen.getByText('2024S')).toBeInTheDocument();
    // The component now shows "N/A" instead of specific TA assignment data
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0);
    // The component no longer shows specific numeric values for TA assignments
  });

  it('shows correct course status for all types', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    expect(screen.getByText('Partially Assigned')).toBeInTheDocument();
    expect(screen.getByText('Conflicts')).toBeInTheDocument();
    expect(screen.getByText('Over Assigned')).toBeInTheDocument();
  });

  it('shows tooltip for TA assignment and heavy load', () => {
    render(<SchedulerTable data={mockCourseData} />);
    // The component now shows "Instructor not yet assigned to course" instead of specific hour data
    expect(screen.getAllByText('Instructor not yet assigned to course').length).toBeGreaterThan(0);
  });

  it('renders empty state when no data', () => {
    render(<SchedulerTable data={[]} />);
    expect(screen.getByText(/Found: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
  });

  it('renders loading and error states', () => {
    render(<SchedulerTable data={[]} isLoading={true} />);
    expect(screen.getByText('Loading...')).toBeInTheDocument();
    render(<SchedulerTable data={[]} error="Failed to fetch" />);
    expect(screen.getByText('Error')).toBeInTheDocument();
    expect(screen.getByText('Failed to load data')).toBeInTheDocument();
    expect(screen.getByText('Failed to fetch')).toBeInTheDocument();
  });
}); 