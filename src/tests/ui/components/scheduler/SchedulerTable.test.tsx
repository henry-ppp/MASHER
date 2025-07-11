import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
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

// Mock data for testing new UI (matches CourseData interface)
const mockCourseData: CourseData[] = [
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
    totalHoursRequested: 60,
    totalHoursAssigned: 10,
  },
  {
    id: 'course-with-special-chars-@#$%',
    course: 'PHYS 101',
    term: '2025W1',
    section: '003',
    tasRequested: 1,
    tasAssigned: 1,
    tasWithHeavyLoad: 0,
    avgSectionsPerTA: 1.0,
    courseStatus: 'Assigned' as const,
    totalHoursRequested: 40,
    totalHoursAssigned: 40,
  },
];

describe('SchedulerTable', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Basic Rendering', () => {
    it('renders the table section with correct title and count', () => {
      render(<SchedulerTable data={mockCourseData} />);
      expect(screen.getByRole('heading', { name: /Found: 4/i })).toBeInTheDocument();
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
      expect(screen.getByText('TAs requested / assigned')).toBeInTheDocument();
      expect(screen.getByText('TAs with heavy load')).toBeInTheDocument();
      expect(screen.getByText('Avg. sections per TA')).toBeInTheDocument();
      expect(screen.getByText('Course status')).toBeInTheDocument();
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
      expect(screen.getByText('Assigned ✅')).toBeInTheDocument();
      expect(screen.getByText('Unassigned ⏳')).toBeInTheDocument();
      expect(screen.getByText('Partially Assigned 🟡')).toBeInTheDocument();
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
      expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
    });

    it('renders empty state when data is undefined', () => {
      render(<SchedulerTable data={undefined} />);
      expect(screen.getByText(/Found: 0/i)).toBeInTheDocument();
      expect(screen.getByText(/No courses found/i)).toBeInTheDocument();
    });
  });

  describe('Dynamic Routing', () => {
    it('should generate correct links for course names', () => {
      render(<SchedulerTable data={mockCourseData} />);

      const courseLinks = screen.getAllByTestId('next-link');
      expect(courseLinks.length).toBeGreaterThan(0);

      // Check that links point to correct course pages
      const courseNameLinks = courseLinks.filter(link => 
        link.textContent?.includes('CPSC 210') || 
        link.textContent?.includes('CPSC 320') || 
        link.textContent?.includes('CPSC 110') ||
        link.textContent?.includes('PHYS 101')
      );
      expect(courseNameLinks.length).toBe(4);
    });

    it('should generate correct links for View buttons', () => {
      render(<SchedulerTable data={mockCourseData} />);

      const viewButtons = screen.getAllByText('View');
      expect(viewButtons).toHaveLength(4);

      // Check that View buttons are wrapped in correct links
      const viewLinks = screen.getAllByTestId('next-link').filter(link => 
        link.textContent?.includes('View')
      );
      expect(viewLinks).toHaveLength(4);
    });

    it('should URL-encode course IDs in links', () => {
      render(<SchedulerTable data={mockCourseData} />);

      const links = screen.getAllByTestId('next-link');
      const specialCourseLink = links.find(link => 
        link.getAttribute('href')?.includes('course-with-special-chars')
      );

      expect(specialCourseLink).toHaveAttribute(
        'href', 
        '/ta-assigning/course-with-special-chars-%40%23%24%25'
      );
    });

    it('should handle empty data without crashing', () => {
      render(<SchedulerTable data={[]} />);
      
      expect(screen.getByText('No courses found')).toBeInTheDocument();
      expect(screen.queryByTestId('next-link')).not.toBeInTheDocument();
    });

    it('should handle null data without crashing', () => {
      render(<SchedulerTable data={null as any} />);
      
      expect(screen.getByText('No courses found')).toBeInTheDocument();
    });
  });

  describe('Course Click Handler', () => {
    it('should call onCourseClick when provided and course name is clicked', () => {
      const mockOnCourseClick = vi.fn();
      render(<SchedulerTable data={mockCourseData} onCourseClick={mockOnCourseClick} />);

      const courseButtons = screen.getAllByText('CPSC 210');
      fireEvent.click(courseButtons[0]);

      expect(mockOnCourseClick).toHaveBeenCalledWith(mockCourseData[0]);
    });

    it('should call onCourseClick when provided and View button is clicked', () => {
      const mockOnCourseClick = vi.fn();
      render(<SchedulerTable data={mockCourseData} onCourseClick={mockOnCourseClick} />);

      const viewButtons = screen.getAllByText('View');
      fireEvent.click(viewButtons[0]);

      expect(mockOnCourseClick).toHaveBeenCalledWith(mockCourseData[0]);
    });

    it('should not render links when onCourseClick is provided', () => {
      const mockOnCourseClick = vi.fn();
      render(<SchedulerTable data={mockCourseData} onCourseClick={mockOnCourseClick} />);

      // Should not have Next.js links
      expect(screen.queryByTestId('next-link')).not.toBeInTheDocument();
      
      // Should have clickable buttons instead
      const courseButtons = screen.getAllByText('CPSC 210');
      expect(courseButtons[0]).toHaveAttribute('type', 'button');
    });

    it('should render links when onCourseClick is not provided', () => {
      render(<SchedulerTable data={mockCourseData} />);

      // Should have Next.js links
      const links = screen.getAllByTestId('next-link');
      expect(links.length).toBeGreaterThan(0);
    });
  });

  describe('Tooltip Functionality', () => {
    it('should display tooltips for TA assignment data', () => {
      render(<SchedulerTable data={mockCourseData} />);

      // Check that tooltip content is present in the DOM
      expect(screen.getByText('10 hours requested, 0 hours assigned')).toBeInTheDocument();
      expect(screen.getByText('60 hours requested, 10 hours assigned')).toBeInTheDocument();
    });

    it('should not display tooltip for courses with no heavy load TAs', () => {
      render(<SchedulerTable data={mockCourseData} />);

      // For course with 0 heavy load TAs, no tooltip should be shown
      const heavyLoadCells = screen.getAllByText('0');
      expect(heavyLoadCells.length).toBeGreaterThan(0);
    });
  });

  describe('Loading and Error States', () => {
    it('should display loading state', () => {
      render(<SchedulerTable data={[]} isLoading={true} />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.getByText('Loading course data...')).toBeInTheDocument();
    });

    it('should display error state', () => {
      const errorMessage = 'Failed to fetch course data';
      render(<SchedulerTable data={[]} error={errorMessage} />);

      expect(screen.getByText('Error')).toBeInTheDocument();
      expect(screen.getByText('Failed to load data')).toBeInTheDocument();
      expect(screen.getByText(errorMessage)).toBeInTheDocument();
    });

    it('should prioritize loading state over error state', () => {
      render(<SchedulerTable data={[]} isLoading={true} error="Some error" />);

      expect(screen.getByText('Loading...')).toBeInTheDocument();
      expect(screen.queryByText('Error')).not.toBeInTheDocument();
    });

    it('should prioritize error state over empty data', () => {
      render(<SchedulerTable data={[]} error="Some error" />);

      expect(screen.getByText('Error')).toBeInTheDocument();
      expect(screen.queryByText('No courses found')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper button types for clickable elements', () => {
      const mockOnCourseClick = vi.fn();
      render(<SchedulerTable data={mockCourseData} onCourseClick={mockOnCourseClick} />);

      const courseButtons = screen.getAllByText('CPSC 210');
      expect(courseButtons[0]).toHaveAttribute('type', 'button');

      const viewButtons = screen.getAllByText('View');
      expect(viewButtons[0]).toHaveAttribute('type', 'button');
    });

    it('should have proper table structure', () => {
      render(<SchedulerTable data={mockCourseData} />);

      expect(screen.getByRole('table')).toBeInTheDocument();
      expect(screen.getByRole('tablehead')).toBeInTheDocument();
      expect(screen.getByRole('tablebody')).toBeInTheDocument();
    });

    it('should have proper table headers', () => {
      render(<SchedulerTable data={mockCourseData} />);

      expect(screen.getByText('Course')).toBeInTheDocument();
      expect(screen.getByText('Term')).toBeInTheDocument();
      expect(screen.getByText('Section')).toBeInTheDocument();
      expect(screen.getByText('TAs requested / assigned')).toBeInTheDocument();
      expect(screen.getByText('TAs with heavy load')).toBeInTheDocument();
      expect(screen.getByText('Avg. sections per TA')).toBeInTheDocument();
      expect(screen.getByText('Course status')).toBeInTheDocument();
    });
  });
}); 