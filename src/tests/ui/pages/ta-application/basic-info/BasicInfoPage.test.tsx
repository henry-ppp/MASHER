import React from 'react';
import { render, screen, act } from '@testing-library/react';
import BasicInfoPage from '@/app/ta-application/basic-info/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/basic-info',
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

describe('TA Application Basic Info Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
    // Mock successful API response for profile
    (global.fetch as any).mockResolvedValueOnce({
      ok: true,
      json: async () => ({ 
        legalFirst: 'John',
        legalLast: 'Doe',
        ubcEmail: 'john.doe@ubc.ca'
      }),
    });
  });

  it('renders the Basic Info page', async () => {
    await act(async () => {
      render(
        <GlobalLogoutModalProvider>
          <BasicInfoPage />
        </GlobalLogoutModalProvider>
      );
    });
    // Check for the unique heading
    expect(screen.getByRole('heading', { name: /ta application - basic information/i, level: 1 })).toBeInTheDocument();
  });
}); 