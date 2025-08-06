import React from 'react';
import { render, screen, act } from '@testing-library/react';
import ConfirmationPage from '@/app/ta-application/confirmation/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/confirmation',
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

describe('TA Application Confirmation Page', () => {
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

  it('renders the Confirmation page', async () => {
    await act(async () => {
      render(
        <GlobalLogoutModalProvider>
          <ConfirmationPage />
        </GlobalLogoutModalProvider>
      );
    });
    // Check that there is one element with the text 'confirmation' in the header
    expect(screen.getByText(/TA Application - Confirmation/i)).toBeInTheDocument();
  });
}); 