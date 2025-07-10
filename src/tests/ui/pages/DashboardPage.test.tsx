import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import { render, screen } from '@testing-library/react';
import DashboardPage from '@/app/dashboard/page';

describe('Dashboard Page', () => {
  it('renders without crashing', () => {
    render(<DashboardPage />);
    // Check for a unique loading message to avoid multiple matches
    expect(screen.getByText(/loading your workspace/i)).toBeInTheDocument();
  });
}); 