import React from 'react';
import { render, screen } from '@testing-library/react';
import ForgotPasswordPage from '@/app/forgot-password/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
}));

describe('ForgotPassword Page', () => {
  it('renders the forgot password form', () => {
    render(<ForgotPasswordPage />);
    // Check that there are two headings with the same name
    const headings = screen.getAllByRole('heading', { name: /reset your password/i });
    expect(headings).toHaveLength(2);
    // Check for the email input field
    expect(screen.getByLabelText(/ubc email/i)).toBeInTheDocument();
    // Check for the button
    expect(screen.getByRole('button', { name: /get verification code/i })).toBeInTheDocument();
  });
}); 