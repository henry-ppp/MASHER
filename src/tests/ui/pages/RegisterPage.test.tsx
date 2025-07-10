import React from 'react';
import { render, screen } from '@testing-library/react';
import RegisterPage from '@/app/register/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/register',
  useSearchParams: () => ({ get: () => null }),
}));

describe('Register Page', () => {
  it('renders the register page', () => {
    render(<RegisterPage />);
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /create your account/i })).toBeInTheDocument();
    // Check for the continue button
    expect(screen.getByRole('button', { name: /continue/i })).toBeInTheDocument();
  });
}); 