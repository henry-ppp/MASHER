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
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

describe('Dashboard Page', () => {
  it('renders without crashing', () => {
    render(
      <GlobalLogoutModalProvider>
        <DashboardPage />
      </GlobalLogoutModalProvider>
    );
    // Check for a unique loading message to avoid multiple matches
    expect(screen.getByText(/loading your workspace/i)).toBeInTheDocument();
  });
}); 