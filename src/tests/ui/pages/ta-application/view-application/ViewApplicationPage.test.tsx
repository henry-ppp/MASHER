import React from 'react';
import { render, screen } from '@testing-library/react';
import ViewApplicationPage from '@/app/ta-application/view-application/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/view-application',
}));

describe('TA Application View Application Page', () => {
  it('renders the View Application page', () => {
    render(<ViewApplicationPage />);
    // Check for a unique heading or label
    expect(screen.getByText(/view application/i)).toBeInTheDocument();
  });
}); 