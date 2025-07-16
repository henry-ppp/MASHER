import React from 'react';
import { render, screen } from '@testing-library/react';
import PhysicsDomainSelectionPage from '@/app/ta-application/domain-selection/physics/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/domain-selection/physics',
  useSearchParams: () => ({ get: () => null }),
}));

describe('Physics Domain Selection Page', () => {
  it('renders the Physics domain selection page', () => {
    render(<PhysicsDomainSelectionPage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /physics domain preferences/i })).toBeInTheDocument();
  });
}); 