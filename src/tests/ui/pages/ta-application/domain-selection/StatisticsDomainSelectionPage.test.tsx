import React from 'react';
import { render, screen } from '@testing-library/react';
import StatisticsDomainSelectionPage from '@/app/ta-application/domain-selection/statistics/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/domain-selection/statistics',
  useSearchParams: () => ({ get: () => null }),
}));

describe('Statistics Domain Selection Page', () => {
  it('renders the Statistics domain selection page', () => {
    render(<StatisticsDomainSelectionPage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /statistics domain preferences/i })).toBeInTheDocument();
  });
}); 