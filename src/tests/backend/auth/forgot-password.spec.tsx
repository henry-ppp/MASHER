import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ForgotPasswordPage from '@/app/forgot-password/page';
import { useRouter } from 'next/navigation';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn()
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

describe('Forgot Password', () => {
  const mockRouter = {
    push: vi.fn()
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
  });

  it('should handle successful password reset request', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ success: true })
    });

    render(<ForgotPasswordPage />);

    // Fill in the email
    fireEvent.change(screen.getByLabelText(/ubc email/i), {
      target: { value: 'test@ubc.ca' }
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /get verification code/i }));

    // Wait for the API call
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/auth/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: 'test@ubc.ca',
          isVerification: true
        })
      });
    });

    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText(/otp has been sent to your email/i)).toBeInTheDocument();
    });
  });

  it('should handle password reset error', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: () => Promise.resolve({ error: 'Invalid email' })
    });

    render(<ForgotPasswordPage />);

    // Fill in the email
    fireEvent.change(screen.getByLabelText(/ubc email/i), {
      target: { value: 'invalid@email.com' }
    });

    // Submit the form
    fireEvent.click(screen.getByRole('button', { name: /get verification code/i }));

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/invalid email/i)).toBeInTheDocument();
    });
  });
}); 