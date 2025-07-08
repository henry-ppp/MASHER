import React from 'react';
import { render, screen } from '@testing-library/react';
import ComputerScienceDomainSelectionPage from '@/app/ta-application/domain-selection/computer-science/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/domain-selection/computer-science',
  useSearchParams: () => ({ get: () => null }),
}));

describe('Computer Science Domain Selection Page', () => {
  it('renders the Computer Science domain selection page', () => {
    render(<ComputerScienceDomainSelectionPage />);
    // Check for a unique heading or label
    expect(screen.getByText(/computer science/i)).toBeInTheDocument();
  });
}); 