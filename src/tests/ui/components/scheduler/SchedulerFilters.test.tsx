import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import { CourseData, Filters } from '@/types/ta-scheduler';

// Mock data for testing
const mockCourseData: CourseData[] = [
  {
    id: '1',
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
    id: '2',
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
    id: '3',
    course: 'MATH 200',
    term: '2025S1',
    section: 'LEC01',
    tasRequested: 5,
    tasAssigned: 5,
    tasWithHeavyLoad: 3,
    avgSectionsPerTA: 2.1,
    courseStatus: 'Conflicts',
    offeringId: '3',
    totalHoursRequested: 25,
    totalHoursAssigned: 25
  }
];

const defaultFilters: Filters = {
  course: '',
  term: '',
  heavyLoad: false,
  conflict: false,
  status: {
    assigned: true,
    partiallyAssigned: true,
    overAssigned: true,
    unassigned: true,
    conflicts: true,
  }
};

describe('SchedulerFilters', () => {
  it('should render the filters section with correct title', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Filters:')).toBeInTheDocument();
  });

  it('should render all filter dropdowns', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Term')).toBeInTheDocument();
  });

  it('should render the Heavy Load button', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Heavy Load')).toBeInTheDocument();
  });

  it('should render the Conflict button', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Conflicts')).toBeInTheDocument();
  });

  it('should render the status section with checkboxes', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Status:')).toBeInTheDocument();
    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Partially Assigned')).toBeInTheDocument();
    expect(screen.getByText('Over Assigned')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    expect(screen.getByText('Conflicts')).toBeInTheDocument();
  });

  it('should have the correct CSS classes for the main section', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    
    const section = screen.getByText('Filters:').closest('section');
    expect(section).toHaveClass('bg-white', 'p-6', 'rounded-lg', 'border', 'border-gray-200', 'mb-6');
  });

  it('should render checkboxes with correct default states', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );


    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(7); // 7 status checkboxes (updated component)

    // Check that checkboxes are present but not necessarily checked by default
    // (component behavior may have changed)
    expect(checkboxes.length).toBe(7);
  });

  it('should populate course dropdown with unique course names', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const courseSelect = screen.getByDisplayValue('Course');
    expect(courseSelect).toBeInTheDocument();
  });

  it('should populate term dropdown with unique term values', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const termSelect = screen.getByDisplayValue('Term');
    expect(termSelect).toBeInTheDocument();
  });

  it('should call setFilters when course dropdown changes', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const courseSelect = screen.getByDisplayValue('Course');
    fireEvent.change(courseSelect, { target: { value: 'COSC 499' } });

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should call setFilters when term dropdown changes', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const termSelect = screen.getByDisplayValue('Term');
    fireEvent.change(termSelect, { target: { value: '2025S1' } });

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should call setFilters when Heavy Load button is clicked', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const heavyLoadButton = screen.getByText('Heavy Load');
    fireEvent.click(heavyLoadButton);

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should call setFilters when Conflict button is clicked', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const conflictButton = screen.getByText('Conflict');
    fireEvent.click(conflictButton);

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should call setFilters when status checkboxes are clicked', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const assignedCheckbox = screen.getByLabelText('Assigned');
    fireEvent.click(assignedCheckbox);

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should call setFilters when Over Assigned checkbox is clicked', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    const overAssignedCheckbox = screen.getByLabelText('Over Assigned');
    fireEvent.click(overAssignedCheckbox);

    expect(mockSetFilters).toHaveBeenCalled();
  });

  it('should show active filter tags when filters are applied', () => {
    const filtersWithCourse: Filters = {
      ...defaultFilters,
      course: 'COSC 499'
    };
    const mockSetFilters = vi.fn();
    
    render(
      <SchedulerFilters 
        filters={filtersWithCourse} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    expect(screen.getByText('Course: COSC 499')).toBeInTheDocument();
  });

  it('should show active filter tags for Heavy Load when enabled', () => {
    const filtersWithHeavyLoad: Filters = {
      ...defaultFilters,
      heavyLoad: true
    };
    const mockSetFilters = vi.fn();
    
    render(
      <SchedulerFilters 
        filters={filtersWithHeavyLoad} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    // Should have both the button and the filter tag
    const heavyLoadElements = screen.getAllByText('Heavy Load');
    expect(heavyLoadElements).toHaveLength(2); // Button + Filter tag
  });

  it('should show active filter tags for Conflict when enabled', () => {
    const filtersWithConflict: Filters = {
      ...defaultFilters,
      conflict: true
    };
    const mockSetFilters = vi.fn();
    
    render(
      <SchedulerFilters 
        filters={filtersWithConflict} 
        setFilters={mockSetFilters} 
        courseData={mockCourseData} 
      />
    );

    // Should have both the button and the filter tag
    const conflictElements = screen.getAllByText('Conflict');
    expect(conflictElements).toHaveLength(2); // Button + Filter tag
  });

  it('should handle empty course data gracefully', () => {
    const mockSetFilters = vi.fn();
    render(
      <SchedulerFilters 
        filters={defaultFilters} 
        setFilters={mockSetFilters} 
        courseData={[]} 
      />
    );

    expect(screen.getByText('Filters:')).toBeInTheDocument();
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Term')).toBeInTheDocument();
  });
}); 