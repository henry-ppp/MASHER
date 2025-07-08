import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/admin',
}));

import { render, screen } from '@testing-library/react';
import AdminPage from '@/app/admin/page';

describe('Admin Page', () => {
  it('renders without crashing', () => {
    render(<AdminPage />);
    expect(screen.getByText(/admin/i)).toBeInTheDocument();
  });

  it('displays the dashboard link', () => {
    render(<AdminPage />);
    expect(screen.getByRole('link', { name: /dashboard/i })).toBeInTheDocument();
  });

  it('displays the TA Application link', () => {
    render(<AdminPage />);
    expect(screen.getByText(/ta application/i)).toBeInTheDocument();
  });

  it('displays the profile link', () => {
    render(<AdminPage />);
    expect(screen.getByText(/profile/i)).toBeInTheDocument();
  });

  it('shows the logout button', () => {
    render(<AdminPage />);
    expect(screen.getByText(/logout/i)).toBeInTheDocument();
  });

  it('shows the loading message', () => {
    render(<AdminPage />);
    expect(screen.getByText(/loading admin dashboard/i)).toBeInTheDocument();
  });
}); 