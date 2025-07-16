import React from 'react';
import { render, screen } from '@testing-library/react';
import WeeklyAvailabilityPage from '@/app/ta-application/weekly-availability/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/weekly-availability',
  useSearchParams: () => ({ get: () => null }),
}));

describe('TA Application Weekly Availability Page', () => {
  it('renders the Weekly Availability page', () => {
    render(<WeeklyAvailabilityPage />);
    // Check that there are two h2 headings with the name 'Weekly Availability'
    const headings = screen.getAllByRole('heading', { name: /weekly availability/i, level: 2 });
    expect(headings).toHaveLength(2);
  });
}); 