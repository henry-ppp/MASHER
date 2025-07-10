import React from 'react';
import { render, screen } from '@testing-library/react';
import SuccessPage from '@/app/ta-application/success/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/success',
}));

describe('TA Application Success Page', () => {
  it('renders the Success page', () => {
    render(<SuccessPage />);
    // Check that there are two elements with the text 'success'
    const successes = screen.getAllByText(/success/i);
    expect(successes).toHaveLength(2);
  });
}); 