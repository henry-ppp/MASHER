import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SchedulerTable from '../../../../components/scheduler/SchedulerTable';

// Mock data for testing new UI (matches CourseData interface)
const mockCourseData = [
  {
    id: '1',
    course: 'CPSC 210',
    term: '2024S',
    section: '001',
    tasRequested: 2,
    tasAssigned: 0,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 0.0,
    courseStatus: 'Assigned' as const,
    offeringId: '1',
    totalHoursRequested: 10,
    totalHoursAssigned: 0,
  },
  {
    id: '2',
    course: 'CPSC 320',
    term: '2024W2',
    section: '001',
    tasRequested: 0,
    tasAssigned: 0,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 0.0,
    courseStatus: 'Unassigned' as const,
    offeringId: '2',
    totalHoursRequested: 0,
    totalHoursAssigned: 0,
  },
  {
    id: '3',
    course: 'CPSC 110',
    term: '2024W1',
    section: '001',
    tasRequested: 6,
    tasAssigned: 1,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 10.0,
    courseStatus: 'Partially Assigned' as const,
    offeringId: '3',
    totalHoursRequested: 60,
    totalHoursAssigned: 10,
  },
];

describe('SchedulerTable', () => {
  it('renders the table section with correct title and count', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByRole('heading', { name: /Found: 3/i })).toBeInTheDocument();
  });

  it('renders the export and reminder buttons', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByText('Export CSV')).toBeInTheDocument();
    expect(screen.getByText('Send Reminders')).toBeInTheDocument();
  });

  it('renders the table with correct headers', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Section')).toBeInTheDocument();
    expect(screen.getByText('TAs Requested / Assigned')).toBeInTheDocument();
    expect(screen.getByText('TAs with Heavy Load')).toBeInTheDocument();
    expect(screen.getByText('Avg. Sections per TA')).toBeInTheDocument();
    expect(screen.getByText('Course Status')).toBeInTheDocument();
  });

  it('renders table data rows with correct values', () => {
    render(<SchedulerTable data={mockCourseData} />);
    expect(screen.getByText('CPSC 210')).toBeInTheDocument();
    expect(screen.getByText('2024S')).toBeInTheDocument();
    expect(screen.getByText('001')).toBeInTheDocument();
    expect(screen.getByText('2 / 0')).toBeInTheDocument();
    expect(screen.getByText('0')).toBeInTheDocument(); // heavy load
    expect(screen.getByText('0.0')).toBeInTheDocument(); // avg sections per TA
    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    expect(screen.getByText('Partially Assigned')).toBeInTheDocument();
  });

  it('renders course status with correct icons', () => {
    render(<SchedulerTable data={mockCourseData} />);
    // Check for status icons (e.g., ⏳, 🟡)
    expect(screen.getByText(/Unassigned/).nextSibling?.textContent).toMatch(/⏳/);
    expect(screen.getByText(/Partially Assigned/).nextSibling?.textContent).toMatch(/🟡/);
  });

  it('renders Export CSV and View buttons for each row', () => {
    render(<SchedulerTable data={mockCourseData} />);
    // There should be one Export CSV button per row plus one in the header
    const exportButtons = screen.getAllByText('Export CSV');
    expect(exportButtons.length).toBe(mockCourseData.length + 1);
    // There should be one View button per row
    const viewButtons = screen.getAllByText('View');
    expect(viewButtons.length).toBe(mockCourseData.length);
  });

  it('renders empty state when no data is fetched', () => {
    render(<SchedulerTable data={[]} />);
    expect(screen.getByText(/Found: 0/i)).toBeInTheDocument();
    // Optionally check for a message or empty row
    expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
  });

  it('renders empty state when data is undefined', () => {
    render(<SchedulerTable data={undefined} />);
    expect(screen.getByText(/Found: 0/i)).toBeInTheDocument();
    expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
  });
}); 