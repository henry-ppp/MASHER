import React from 'react';
import { render, screen } from '@testing-library/react';
import WeeklyAvailabilityPage from '@/app/ta-application/weekly-availability/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/weekly-availability',
  useSearchParams: () => ({ get: () => null }),
}));

// Mock localStorage and sessionStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
});

// Mock fetch
global.fetch = vi.fn();

describe('TA Application Weekly Availability Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
  });

  it('renders the Weekly Availability page', () => {
    render(
      <GlobalLogoutModalProvider>
        <WeeklyAvailabilityPage />
      </GlobalLogoutModalProvider>
    );
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /ta application - weekly availability/i, level: 1 })).toBeInTheDocument();
  });
}); 