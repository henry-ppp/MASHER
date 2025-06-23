import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TASchedulerPage from '../../app/ta-scheduler/page';

// Mock useRouter from next/navigation as it's used by child components
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('TASchedulerPage', () => {
  it('should render the main components of the TA scheduler dashboard', () => {
    render(<TASchedulerPage />);

    // Check if the sticky header is rendered with the correct title
    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /TA scheduler dashboard/i, level: 1 })).toBeInTheDocument();

    // Check if the sidebar is present
    expect(screen.getByRole('complementary')).toBeInTheDocument();

    // Check if the main content area is rendered
    const mainContent = screen.getByRole('main');
    expect(mainContent).toBeInTheDocument();

    // Check for the "Term Summary" section and its stat cards
    expect(screen.getByRole('heading', { name: /Term Summary/i, level: 2 })).toBeInTheDocument();
    expect(screen.getByText(/Total TAs Assigned/i)).toBeInTheDocument();
    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getByText(/Avg. Assign-per Student/i)).toBeInTheDocument();
    expect(screen.getByText('2.3')).toBeInTheDocument();

    // Check for the filters section
    expect(screen.getByText(/Filters:/i)).toBeInTheDocument();

    // Check for the table section
    expect(screen.getByRole('table')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Found: 5611/i, level: 2 })).toBeInTheDocument();
  });
}); 