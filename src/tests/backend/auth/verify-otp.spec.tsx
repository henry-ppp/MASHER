import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter, useSearchParams } from 'next/navigation';
import React from 'react';
import VerifyOTPPage from '@/app/verify-otp/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  useSearchParams: vi.fn(() => new URLSearchParams()),
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('OTP Verification', () => {
  const mockRouter = {
    push: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
  });

  it('should render OTP verification form correctly', () => {
    const searchParams = new URLSearchParams('?email=test@ubc.ca');
    (useSearchParams as any).mockReturnValue(searchParams);

    render(<VerifyOTPPage />);
    
    expect(screen.getByText(/verify your email/i)).toBeInTheDocument();
    expect(screen.getByText(/enter the verification code sent to your ubc email/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /verify code/i })).toBeInTheDocument();
    expect(screen.getByText(/didn't receive the code/i)).toBeInTheDocument();
  });

  it('should handle successful OTP verification', async () => {
    const searchParams = new URLSearchParams('?email=test@ubc.ca');
    (useSearchParams as any).mockReturnValue(searchParams);

    // Mock the verify-otp API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ message: 'Email verified successfully' }),
    });

    // Mock the check-user API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ exists: false }),
    });

    render(<VerifyOTPPage />);
    
    // Fill in OTP inputs
    const otpInputs = screen.getAllByRole('textbox');
    otpInputs.forEach((input, index) => {
      fireEvent.change(input, { target: { value: (index + 1).toString() } });
    });

    // Submit the form by clicking the verify button
    fireEvent.click(screen.getByRole('button', { name: /verify code/i }));

    // Verify the API calls
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/verify-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@ubc.ca',
          otp: '123456'
        })
      });
    });

    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/check-user', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'test@ubc.ca' })
      });
    });

    // Check for success message
    await waitFor(() => {
      expect(screen.getByText(/email verified successfully/i)).toBeInTheDocument();
    });

    // Check for redirect
    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/register?email=test%40ubc.ca&verified=true');
    }, { timeout: 2000 });
  });

  it('should handle invalid OTP', async () => {
    const searchParams = new URLSearchParams('?email=test@ubc.ca');
    (useSearchParams as any).mockReturnValue(searchParams);

    // Mock the verify-otp API call with error
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'Invalid verification code' }),
    });

    render(<VerifyOTPPage />);
    
    // Fill in OTP inputs with invalid code
    const otpInputs = screen.getAllByRole('textbox');
    otpInputs.forEach((input) => {
      fireEvent.change(input, { target: { value: '0' } });
    });

    // Submit the form by clicking the verify button
    fireEvent.click(screen.getByRole('button', { name: /verify code/i }));

    // Check for error message
    await waitFor(() => {
      expect(screen.getByText(/invalid verification code/i)).toBeInTheDocument();
    });
  });

  it('should handle existing user error', async () => {
    const searchParams = new URLSearchParams('?email=test@ubc.ca');
    (useSearchParams as any).mockReturnValue(searchParams);

    // Mock the verify-otp API call
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ message: 'Email verified successfully' }),
    });

    // Mock the check-user API call with existing user
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ exists: true }),
    });

    render(<VerifyOTPPage />);
    
    // Fill in OTP inputs
    const otpInputs = screen.getAllByRole('textbox');
    otpInputs.forEach((input, index) => {
      fireEvent.change(input, { target: { value: (index + 1).toString() } });
    });

    // Submit the form by clicking the verify button
    fireEvent.click(screen.getByRole('button', { name: /verify code/i }));

    // Check for error message
    await waitFor(() => {
      expect(screen.getByText(/an account with this email already exists/i)).toBeInTheDocument();
    });
  });

  it('should handle going back', async () => {
    const searchParams = new URLSearchParams('?email=test@ubc.ca');
    (useSearchParams as any).mockReturnValue(searchParams);

    render(<VerifyOTPPage />);
    
    fireEvent.click(screen.getByRole('button', { name: /go back/i }));

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/register');
    });
  });

  it('should handle missing email parameter', () => {
    const searchParams = new URLSearchParams();
    (useSearchParams as any).mockReturnValue(searchParams);

    render(<VerifyOTPPage />);
    
    expect(mockRouter.push).toHaveBeenCalledWith('/register');
  });
});