import React from 'react';
import { render, screen } from '@testing-library/react';
import MathDomainSelectionPage from '@/app/ta-application/domain-selection/mathematics/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/domain-selection/math',
  useSearchParams: () => ({ get: () => null }),
}));

describe('Math Domain Selection Page', () => {
  it('renders the Math domain selection page', () => {
    render(<MathDomainSelectionPage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /mathematics domain preferences/i })).toBeInTheDocument();
  });
}); 