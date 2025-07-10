import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SchedulerTable from '@/components/scheduler/SchedulerTable';

// Mock data for testing
const mockCourseData = [
  {
    course: 'COSC101',
    instructor: 'Dr. Smith',
    tas: '7',
    heavyLoad: 'Yes',
    weeklyHours: 8,
    assignmentsPerTA: 6.5,
    courseStatus: 'Assigned',
    offeringId: '1'
  },
  {
    course: 'COSC221',
    instructor: 'Dr. Zhou',
    tas: '5',
    heavyLoad: 'No',
    weeklyHours: 6,
    assignmentsPerTA: 5.0,
    courseStatus: 'Conflicts',
    offeringId: '2'
  },
  {
    course: 'COSC304',
    instructor: 'Dr. Brown',
    tas: '4',
    heavyLoad: 'Yes',
    weeklyHours: 7,
    assignmentsPerTA: 4.5,
    courseStatus: 'Pending',
    offeringId: '3'
  },
  {
    course: 'COSC102',
    instructor: 'Dr. Stonz',
    tas: '6',
    heavyLoad: 'No',
    weeklyHours: 9,
    assignmentsPerTA: 7.2,
    courseStatus: 'Assigned',
    offeringId: '4'
  },
  {
    course: 'COSC303',
    instructor: 'Dr. Schmitt',
    tas: '3',
    heavyLoad: 'Yes',
    weeklyHours: 5,
    assignmentsPerTA: 3.8,
    courseStatus: 'Unassigned',
    offeringId: '5'
  },
  {
    course: 'COSC449',
    instructor: 'Dr. Gray',
    tas: '2',
    heavyLoad: 'No',
    weeklyHours: 10,
    assignmentsPerTA: 8.0,
    courseStatus: 'Assigned',
    offeringId: '6'
  }
];

describe('SchedulerTable', () => {
  it('should render the table section with correct title', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    expect(screen.getByRole('heading', { name: /Found: 3/i, level: 2 })).toBeInTheDocument();
  });

  it('should render the export and reminder buttons', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    const exportButtons = screen.getAllByText('Export CSV');
    expect(exportButtons.length).toBeGreaterThan(0);
    expect(screen.getByText('Send Reminders')).toBeInTheDocument();
  });

  it('should render the table with correct headers', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Check for table headers
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Section')).toBeInTheDocument();
    expect(screen.getByText('TAs requested / assigned')).toBeInTheDocument();
    expect(screen.getByText('TAs with heavy load')).toBeInTheDocument();
    expect(screen.getByText('Avg. sections per TA')).toBeInTheDocument();
    expect(screen.getByText('Course status')).toBeInTheDocument();
  });

  it('should render table data rows', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    // Check for course names
    expect(screen.getByText('COSC 499')).toBeInTheDocument();
    expect(screen.getByText('COSC 301')).toBeInTheDocument();
    expect(screen.getByText('COSC 304')).toBeInTheDocument();
  });

  it('should render instructor names', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    const termCells = screen.getAllByText('2025S1');
    expect(termCells).toHaveLength(3);
  });

  it('should render section data correctly', () => {
    render(<SchedulerTable data={mockData} />);

    expect(screen.getByText('LEC01')).toBeInTheDocument();
    expect(screen.getByText('LAB01')).toBeInTheDocument();
  });

  it('should render TA counts', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    // Use getAllByText to get all instances and check specific ones
    const taCounts = screen.getAllByText(/^[2-7]$/);
    expect(taCounts.length).toBeGreaterThan(0);
  });

  it('should render heavy load indicators', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    expect(screen.getAllByText('Yes').length).toBeGreaterThan(0);
    expect(screen.getAllByText('No').length).toBeGreaterThan(0);
  });

  it('should render weekly hours', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    // Check for specific weekly hours values using getAllByText
    ['8', '7', '9', '5', '10'].forEach(val => {
      expect(screen.getAllByText(val).length).toBeGreaterThan(0);
    });
  });

  it('should render assignments per TA', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    expect(screen.getByText('6.5')).toBeInTheDocument();
    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText('7.2')).toBeInTheDocument();
    expect(screen.getByText('3.8')).toBeInTheDocument();
    expect(screen.getByText('8.0')).toBeInTheDocument();
  });

  it('should render course status badges', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    // Check for status badges with emojis using getAllByText
    ['Assigned ✅', 'Conflicts ❌', 'Pending 🟡'].forEach(status => {
      expect(screen.getAllByText(new RegExp(status)).length).toBeGreaterThan(0);
    });
  });

  it('should render view buttons for each row', () => {
    render(<SchedulerTable courseData={mockCourseData} />);

    const viewButtons = screen.getAllByText('View');
    expect(viewButtons).toHaveLength(3); // 3 rows in the table
  });

  it('should render export CSV buttons for each row', () => {
    render(<SchedulerTable data={mockData} />);

    const exportButtons = screen.getAllByText('Export CSV');
    expect(exportButtons).toHaveLength(4); // 1 in header + 3 in rows
  });

  it('should have the correct CSS classes for the main section', () => {
    render(<SchedulerTable courseData={mockCourseData} />);
    
    const section = screen.getByRole('heading', { name: /Found: 3/i }).closest('section');
    expect(section).toHaveClass('bg-white', 'rounded-lg', 'border', 'border-gray-200');
  });

  it('should render an Export CSV button for every course row', () => {
    render(<SchedulerTable courseData={mockCourseData} />);
    
    // Get all Export CSV buttons and filter out the header one
    const allExportButtons = screen.getAllByText('Export CSV');
    // There's 1 header button + 6 row buttons = 7 total
    expect(allExportButtons).toHaveLength(7);
    
    // Check that the header button has the correct classes
    const headerButton = allExportButtons[0];
    expect(headerButton).toHaveClass('bg-white', 'text-gray-700', 'border', 'border-gray-300');
  });
}); 