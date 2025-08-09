import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import ViewApplicationPage from '@/app/ta-application/view-application/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/view-application',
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

describe('TA Application View Application Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['student'] });
      }
      return null;
    });
    // Mock successful API response
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ applications: [] }),
    });
  });

  it('renders the View Application page', async () => {
    render(
      <GlobalLogoutModalProvider>
        <ViewApplicationPage />
      </GlobalLogoutModalProvider>
    );
    // Wait for the component to load and render the main content
    await waitFor(() => {
      expect(screen.getByText(/my applications/i)).toBeInTheDocument();
    });
  });
}); 