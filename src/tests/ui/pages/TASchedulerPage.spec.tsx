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

vi.mock('@/components/ui/sidebar', () => ({
  default: () => <div data-testid="analytics-sidebar">AnalyticsSidebar Component</div>,
}));

describe('TASchedulerPage', () => {
  it('should render the main page layout structure', () => {
    render(<TASchedulerPage />);

    // Check if the main page container is rendered
    const pageContainer = screen.getByTestId('header').closest('.flex.min-h-screen');
    expect(pageContainer).toBeInTheDocument();
    expect(pageContainer).toHaveClass('flex', 'min-h-screen', 'bg-gray-50', 'text-gray-800');
  });

  it('should render all major page components', () => {
    render(<TASchedulerPage />);

    // Check that all main components are rendered
    expect(screen.getByTestId('analytics-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('header')).toBeInTheDocument();
    expect(screen.getByTestId('scheduler-filters')).toBeInTheDocument();
    expect(screen.getByTestId('scheduler-table')).toBeInTheDocument();
  });

  it('should render the Term Summary section with stat cards', () => {
    render(<TASchedulerPage />);

    // Check for the Term Summary section
    expect(screen.getByRole('heading', { name: /Term Summary/i, level: 2 })).toBeInTheDocument();
    
    // Check that stat cards are rendered (using mocked components)
    expect(screen.getByTestId('stat-card-Total TAs Assigned')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-Avg. Assign-per Student')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-Unassigned Courses')).toBeInTheDocument();
    expect(screen.getByTestId('stat-card-Students w. Hevvy Workloads')).toBeInTheDocument();
  });

  it('should have the correct page structure with sidebar and main content', () => {
    render(<TASchedulerPage />);

    // Check that the page has the correct flex layout structure
    const mainContent = screen.getByTestId('header').closest('.flex-1');
    expect(mainContent).toBeInTheDocument();
    expect(mainContent).toHaveClass('flex-1', 'flex', 'flex-col');
  });

  it('should render the main content area with proper padding', () => {
    render(<TASchedulerPage />);

    const mainElement = screen.getByRole('main');
    expect(mainElement).toBeInTheDocument();
    expect(mainElement).toHaveClass('p-8');
  });

  it('should maintain proper component hierarchy and layout', () => {
    render(<TASchedulerPage />);

    // Verify the overall page structure
    const pageContainer = screen.getByTestId('header').closest('.flex.min-h-screen');
    const sidebar = screen.getByTestId('analytics-sidebar');
    const mainContent = screen.getByTestId('header').closest('.flex-1');

    expect(pageContainer).toContainElement(sidebar as HTMLElement);
    expect(pageContainer).toContainElement(mainContent as HTMLElement);
    expect(mainContent).toContainElement(screen.getByTestId('header') as HTMLElement);
    expect(mainContent).toContainElement(screen.getByRole('main') as HTMLElement);
  });
}); 