import React from 'react';
import { render, screen } from '@testing-library/react';
import AcademicProfilePage from '@/app/ta-application/academic-profile/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/academic-profile',
  useSearchParams: () => ({ get: () => null }),
}));

describe('TA Application Academic Profile Page', () => {
  it('renders the Academic Profile page', () => {
    render(<AcademicProfilePage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /academic profile/i, level: 2 })).toBeInTheDocument();
  });
}); 