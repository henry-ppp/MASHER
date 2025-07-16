import React from 'react';
import { render, screen } from '@testing-library/react';
import TASchedulerPage from '@/app/ta-scheduler/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-scheduler',
}));

describe('TA Scheduler Page', () => {
  it('renders the TA Scheduler dashboard', () => {
    render(<TASchedulerPage />);
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /ta scheduler - scheduler dashboard/i })).toBeInTheDocument();
    // Check for the term summary subheading
    expect(screen.getByRole('heading', { name: /term summary/i })).toBeInTheDocument();
  });
}); 