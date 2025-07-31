import React from 'react';
import { render, screen } from '@testing-library/react';
import TASchedulerPage from '@/app/ta-scheduler/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-scheduler',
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

describe('TA Scheduler Page', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    localStorageMock.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['admin'] });
      }
      if (key === 'token') {
        return 'mock-token';
      }
      return null;
    });
    
    // Mock successful API response
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({ courses: [] }),
    });
  });

  it('renders the TA Scheduler dashboard', () => {
    render(<TASchedulerPage />);
    // Check for the loading state since the component shows a loading spinner
    expect(screen.getByText('Loading scheduler dashboard...')).toBeInTheDocument();
  });
}); 