import React from 'react';
import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import TASchedulerPage from '../../../app/ta-scheduler/page';

// Mock useRouter from next/navigation as it's used by child components
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

// Mock localStorage to prevent authentication redirects
Object.defineProperty(window, 'localStorage', {
  value: {
    getItem: vi.fn(() => null),
  },
  writable: true,
});

// Mock child components to focus on page-level testing
vi.mock('@/components/scheduler/Header', () => ({
  default: () => <div data-testid="header">Header Component</div>,
}));

vi.mock('@/components/scheduler/StatCard', () => ({
  default: ({ title, value }: { title: string; value: string }) => (
    <div data-testid={`stat-card-${title}`}>StatCard: {title} - {value}</div>
  ),
}));

vi.mock('@/components/scheduler/SchedulerFilters', () => ({
  default: () => <div data-testid="scheduler-filters">SchedulerFilters Component</div>,
}));

vi.mock('@/components/scheduler/SchedulerTable', () => ({
  default: () => <div data-testid="scheduler-table">SchedulerTable Component</div>,
}));

vi.mock('@/components/ui/updateSidebar', () => ({
  default: () => <div data-testid="analytics-sidebar">AnalyticsSidebar Component</div>,
}));

describe('TASchedulerPage', () => {
  it('should render the main page layout structure', () => {
    render(<TASchedulerPage />);

    // Check if the main page container is rendered
    expect(screen.getByTestId('analytics-sidebar')).toBeInTheDocument();
    expect(screen.getByText('Loading scheduler dashboard...')).toBeInTheDocument();
  });

  it('should render the loading state initially', () => {
    render(<TASchedulerPage />);

    // Check that the loading state is displayed
    expect(screen.getByText('Loading scheduler dashboard...')).toBeInTheDocument();
    expect(screen.getByTestId('analytics-sidebar')).toBeInTheDocument();
  });

  it('should have the correct page structure with sidebar', () => {
    render(<TASchedulerPage />);

    // Check that the page has the correct flex layout structure
    const sidebar = screen.getByTestId('analytics-sidebar');
    expect(sidebar).toBeInTheDocument();
    
    // Check for the loading container
    const loadingContainer = screen.getByText('Loading scheduler dashboard...').closest('.flex-1');
    expect(loadingContainer).toBeInTheDocument();
  });

  it('should render the analytics sidebar', () => {
    render(<TASchedulerPage />);

    const sidebar = screen.getByTestId('analytics-sidebar');
    expect(sidebar).toBeInTheDocument();
    expect(sidebar).toHaveTextContent('AnalyticsSidebar Component');
  });

  it('should display loading message', () => {
    render(<TASchedulerPage />);

    expect(screen.getByText('Loading scheduler dashboard...')).toBeInTheDocument();
  });

  it('should maintain proper component hierarchy', () => {
    render(<TASchedulerPage />);

    // Verify the overall page structure
    const sidebar = screen.getByTestId('analytics-sidebar');
    const loadingText = screen.getByText('Loading scheduler dashboard...');

    expect(sidebar).toBeInTheDocument();
    expect(loadingText).toBeInTheDocument();
  });
}); 