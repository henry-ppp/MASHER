import React from 'react';
import { render, screen } from '@testing-library/react';
import ConfirmationPage from '@/app/ta-application/confirmation/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/confirmation',
}));

describe('TA Application Confirmation Page', () => {
  it('renders the Confirmation page', () => {
    render(<ConfirmationPage />);
    // Check that there are two elements with the text 'confirmation'
    const confirmations = screen.getAllByText(/confirmation/i);
    expect(confirmations).toHaveLength(2);
  });
}); 