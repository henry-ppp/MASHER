import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';

// Mock data for testing
const mockCourseData = [
  {
    course: 'CS 101',
    instructor: 'Dr. Smith',
    tas: '2',
    heavyLoad: 'Yes',
    weeklyHours: 20,
    assignmentsPerTA: 3,
    courseStatus: 'Assigned',
    offeringId: '1'
  },
  {
    course: 'MATH 201',
    instructor: 'Dr. Johnson',
    tas: '1',
    heavyLoad: 'No',
    weeklyHours: 15,
    assignmentsPerTA: 2,
    courseStatus: 'Unassigned',
    offeringId: '2'
  }
];

const mockOnFilterChange = vi.fn();

describe('SchedulerFilters', () => {
  it('should render the filters section with correct title', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText(/Filters:/i)).toBeInTheDocument();
  });

  it('should render all filter dropdowns', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Instructor')).toBeInTheDocument();
  });

  it('should render the Heavy Load button', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText('Heavy Load')).toBeInTheDocument();
  });

  it('should render the Conflict filter tag', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText('Conflicts')).toBeInTheDocument();
  });

  it('should render the results count', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText(/Found/i)).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument(); // 2 mock courses
  });

  it('should render the status section with checkboxes', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    expect(screen.getByText(/Status:/i)).toBeInTheDocument();
    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    expect(screen.getByText('Conflicts')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('should have the correct CSS classes for the main section', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);
    
    const section = screen.getByText(/Filters:/i).closest('section');
    expect(section).toHaveClass('bg-white', 'p-6', 'rounded-lg', 'border', 'border-gray-200', 'mb-6');
  });

  it('should render checkboxes with correct default states', () => {
    render(<SchedulerFilters courseData={mockCourseData} onFilterChange={mockOnFilterChange} />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(4); // 4 status checkboxes

    // Check that all checkboxes are checked by default
    checkboxes.forEach(checkbox => {
      expect(checkbox).toBeChecked();
    });
  });
}); 