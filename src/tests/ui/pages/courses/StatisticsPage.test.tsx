import { vi } from 'vitest';
import { render, screen, act } from '@testing-library/react';

// Mock fetch to prevent API calls
global.fetch = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/courses/statistics',
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

import StatisticsPage from '@/app/courses/statistics/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

describe('Statistics Course Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock fetch to never resolve, keeping component in loading state
    vi.mocked(fetch).mockImplementation(() => 
      new Promise(() => {
        // Never resolve - keeps component in loading state
      })
    );
  });

  it('renders without crashing', async () => {
    await act(async () => {
      render(
        <GlobalLogoutModalProvider>
          <StatisticsPage />
        </GlobalLogoutModalProvider>
      );
    });
    expect(screen.getByText(/loading statistics courses/i)).toBeInTheDocument();
  });
}); 