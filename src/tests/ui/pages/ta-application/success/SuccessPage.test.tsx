import React from 'react';
import { render, screen } from '@testing-library/react';
import SuccessPage from '@/app/ta-application/success/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-application/success',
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

describe('TA Application Success Page', () => {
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

  it('renders the Success page', () => {
    render(
      <GlobalLogoutModalProvider>
        <SuccessPage />
      </GlobalLogoutModalProvider>
    );
    // Check that there are two elements with the text 'success'
    const successes = screen.getAllByText(/success/i);
    expect(successes).toHaveLength(2);
  });
}); 