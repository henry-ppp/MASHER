import React from 'react';
import { render, screen } from '@testing-library/react';
import TAApplicationPage from '@/app/ta-application/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application',
  useSearchParams: () => ({ get: () => null }),
}));

describe('TA Application Page', () => {
  it('renders the TA Application page', () => {
    render(<TAApplicationPage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /welcome to ta application/i })).toBeInTheDocument();
  });
}); 