import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SchedulerTable from '@/components/scheduler/SchedulerTable';

describe('SchedulerTable', () => {
  it('should render the table section with correct title', () => {
    render(<SchedulerTable />);

    expect(screen.getByRole('heading', { name: /Found: 6/i, level: 2 })).toBeInTheDocument();
  });

  it('should render the export and reminder buttons', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('Export CSV')).toBeInTheDocument();
    expect(screen.getByText('Send Reminders')).toBeInTheDocument();
  });

  it('should render the table with correct headers', () => {
    render(<SchedulerTable />);

    const table = screen.getByRole('table');
    expect(table).toBeInTheDocument();

    // Check for table headers
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Instructor')).toBeInTheDocument();
    expect(screen.getByText('#TAs')).toBeInTheDocument();
    expect(screen.getByText('Heavy Load')).toBeInTheDocument();
    expect(screen.getByText('Weekly Hours Assigned')).toBeInTheDocument();
    expect(screen.getByText('Assignments per TA')).toBeInTheDocument();
    expect(screen.getByText('Course Status')).toBeInTheDocument();
  });

  it('should render table data rows', () => {
    render(<SchedulerTable />);

    // Check for some of the course data
    expect(screen.getByText('COSC101')).toBeInTheDocument();
    expect(screen.getByText('COSC221')).toBeInTheDocument();
    expect(screen.getByText('COSC304')).toBeInTheDocument();
    expect(screen.getByText('COSC102')).toBeInTheDocument();
    expect(screen.getByText('COSC303')).toBeInTheDocument();
    expect(screen.getByText('COSC449')).toBeInTheDocument();
  });

  it('should render instructor names', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('Dr. Smith')).toBeInTheDocument();
    expect(screen.getByText('Dr. Zhou')).toBeInTheDocument();
    expect(screen.getByText('Dr. Brown')).toBeInTheDocument();
    expect(screen.getByText('Dr. Stonz')).toBeInTheDocument();
    expect(screen.getByText('Dr. Schmitt')).toBeInTheDocument();
    expect(screen.getByText('Dr. Gray')).toBeInTheDocument();
  });

  it('should render TA counts', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('4')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('3')).toBeInTheDocument();
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('should render heavy load indicators', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('Yes')).toBeInTheDocument();
    expect(screen.getByText('No')).toBeInTheDocument();
  });

  it('should render weekly hours', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('8')).toBeInTheDocument();
    expect(screen.getByText('6')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getByText('9')).toBeInTheDocument();
    expect(screen.getByText('5')).toBeInTheDocument();
    expect(screen.getByText('10')).toBeInTheDocument();
  });

  it('should render assignments per TA', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('6.5')).toBeInTheDocument();
    expect(screen.getByText('5.0')).toBeInTheDocument();
    expect(screen.getByText('4.5')).toBeInTheDocument();
    expect(screen.getByText('7.2')).toBeInTheDocument();
    expect(screen.getByText('3.8')).toBeInTheDocument();
    expect(screen.getByText('8.0')).toBeInTheDocument();
  });

  it('should render course status badges', () => {
    render(<SchedulerTable />);

    expect(screen.getByText('Assigned')).toBeInTheDocument();
    expect(screen.getByText('Conflicts')).toBeInTheDocument();
    expect(screen.getByText('Pending')).toBeInTheDocument();
  });

  it('should render view buttons for each row', () => {
    render(<SchedulerTable />);

    const viewButtons = screen.getAllByText('View');
    expect(viewButtons).toHaveLength(6); // 6 rows in the table
  });

  it('should have the correct CSS classes for the main section', () => {
    render(<SchedulerTable />);
    
    const section = screen.getByRole('heading', { name: /Found: 6/i }).closest('section');
    expect(section).toHaveClass('bg-white', 'rounded-lg', 'border', 'border-gray-200');
  });

  it('should render an Export CSV button for every course row', () => {
    render(<SchedulerTable />);
    const exportButtons = screen.getAllByText('Export CSV');
    // There are 6 courses, so there should be 6 Export CSV buttons
    expect(exportButtons).toHaveLength(6);
    exportButtons.forEach((btn) => {
      expect(btn).toHaveClass('bg-white', 'text-gray-800', 'border', 'border-gray-300');
    });
  });
}); 