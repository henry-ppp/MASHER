import React from 'react';
import { render, screen } from '@testing-library/react';
import PreviousExperiencePage from '@/app/ta-application/previous-experience/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/previous-experience',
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

describe('TA Application Previous Experience Page', () => {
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

  it('renders the Previous Experience page', () => {
    render(
      <GlobalLogoutModalProvider>
        <PreviousExperiencePage />
      </GlobalLogoutModalProvider>
    );
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /ta application - previous experience/i, level: 1 })).toBeInTheDocument();
  });
}); 