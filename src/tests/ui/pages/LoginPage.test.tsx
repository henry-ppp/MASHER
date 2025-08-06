import React from 'react';
import { render, screen } from '@testing-library/react';
import LoginPage from '@/app/login/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/login',
}));

describe('Login Page', () => {
  it('renders the login page', async () => {
    render(<LoginPage />);
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /welcome back/i })).toBeInTheDocument();
    // Check for the sign in button
    expect(screen.getByRole('button', { name: /sign in/i })).toBeInTheDocument();
  }, 30000); // Increase timeout to 30 seconds
}); 