import React from 'react';
import { render, screen } from '@testing-library/react';
import PreviousExperiencePage from '@/app/ta-application/previous-experience/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/previous-experience',
  useSearchParams: () => ({ get: () => null }),
}));

describe('TA Application Previous Experience Page', () => {
  it('renders the Previous Experience page', () => {
    render(<PreviousExperiencePage />);
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /previous experience/i, level: 2 })).toBeInTheDocument();
  });
}); 