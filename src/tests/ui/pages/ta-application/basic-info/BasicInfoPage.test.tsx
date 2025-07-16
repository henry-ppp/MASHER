import React from 'react';
import { render, screen } from '@testing-library/react';
import BasicInfoPage from '@/app/ta-application/basic-info/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/basic-info',
  useSearchParams: () => ({ get: () => null }),
}));

describe('TA Application Basic Info Page', () => {
  it('renders the Basic Info page', () => {
    render(<BasicInfoPage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /basic information/i, level: 2 })).toBeInTheDocument();
  });
}); 