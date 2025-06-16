import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import RegisterPage from '@/app/register/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Sign Up', () => {
  const mockRouter = {
    push: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
    (useSearchParams as any).mockReturnValue(new URLSearchParams());
  });

  // Test: Verify that the registration form renders correctly
  it('should render registration form correctly', () => {
    render(<RegisterPage />);
    
    expect(screen.getByLabelText(/ubc email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
  });

  // Test: Verify email verification flow - API call and navigation to OTP verification
  it('should handle email verification', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ message: 'Verification code sent' }),
    });

    render(<RegisterPage />);
    
    const emailInput = screen.getByLabelText(/ubc email/i);
    fireEvent.change(emailInput, { target: { value: 'test@ubc.ca' } });
    
    const submitButton = screen.getByRole('button', { name: /continue/i });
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
    });
  });
}); 