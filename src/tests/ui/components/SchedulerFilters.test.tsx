import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import SchedulerFilters from '@/components/scheduler/SchedulerFilters';
import TASchedulerPage from '@/app/ta-scheduler/page1';

describe('SchedulerFilters', () => {
  it('should render the filters section with correct title', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText(/Filters:/i)).toBeInTheDocument();
  });

  it('should render all filter dropdowns', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText('Term')).toBeInTheDocument();
    expect(screen.getByText('Course')).toBeInTheDocument();
    expect(screen.getByText('Instructor')).toBeInTheDocument();
  });

  it('should render the Heavy Load button', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText('Heavy Load')).toBeInTheDocument();
  });

  it('should render the Conflict filter tag', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText('Conflict')).toBeInTheDocument();
  });

  it('should render the results count', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText(/Found/i)).toBeInTheDocument();
    expect(screen.getByText('611')).toBeInTheDocument();
  });

  it('should render the status section with checkboxes', () => {
    render(<SchedulerFilters />);

    expect(screen.getByText(/Status:/i)).toBeInTheDocument();
    expect(screen.getByText('in progress')).toBeInTheDocument();
    expect(screen.getByText('Unassigned')).toBeInTheDocument();
    expect(screen.getByText('Suspended')).toBeInTheDocument();
    expect(screen.getByText('Anticipated')).toBeInTheDocument();
  });

  it('should have the correct CSS classes for the main section', () => {
    render(<SchedulerFilters />);
    
    const section = screen.getByText(/Filters:/i).closest('section');
    expect(section).toHaveClass('bg-white', 'p-6', 'rounded-lg', 'border', 'border-gray-200', 'mb-6');
  });

  it('should render checkboxes with correct default states', () => {
    render(<SchedulerFilters />);

    const checkboxes = screen.getAllByRole('checkbox');
    expect(checkboxes).toHaveLength(4); // 4 status checkboxes

    // Check that the "in progress" checkbox is checked by default
    const inProgressCheckbox = screen.getByLabelText('in progress');
    expect(inProgressCheckbox).toBeChecked();
  });
}); 