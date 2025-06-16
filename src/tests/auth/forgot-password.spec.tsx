import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import React from 'react';
import ForgotPasswordPage from '@/app/forgot-password/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Forgot Password', () => {
  const mockRouter = {
    push: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
  });

  // Test: Verify that the forgot password form renders correctly
  it('should render forgot password form correctly', () => {
    render(<ForgotPasswordPage />);
    
    expect(screen.getByLabelText(/ubc email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /get verification code/i })).toBeInTheDocument();
  });

  // Test: Verify password reset request flow - API call and navigation to OTP verification
  it('should handle password reset request', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ message: 'Verification code sent' }),
    });

    render(<ForgotPasswordPage />);
    
    const emailInput = screen.getByLabelText(/ubc email/i);
    fireEvent.change(emailInput, { target: { value: 'test@ubc.ca' } });
    
    const submitButton = screen.getByRole('button', { name: /get verification code/i });
    fireEvent.click(submitButton);

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@ubc.ca', isVerification: true })
      });
    });

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/verify-otp?email=test%40ubc.ca');
    }, { timeout: 2000 });
  });
}); 