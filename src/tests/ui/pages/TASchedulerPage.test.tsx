import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import TASchedulerPage from '@/app/ta-scheduler/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/ta-scheduler',
}));

// Mock all the components used in TASchedulerPage
vi.mock('@/components/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('@/components/scheduler/TASchedulerSummaryCards', () => ({
  default: ({ term, filters }: any) => (
    <div data-testid="ta-scheduler-summary-cards">
      TA Scheduler Summary Cards
    </div>
  ),
}));

vi.mock('@/components/scheduler/SchedulerFilters', () => ({
  default: ({ filters, setFilters, courseData }: any) => (
    <div data-testid="scheduler-filters">
      Scheduler Filters
    </div>
  ),
}));

vi.mock('@/components/scheduler/SchedulerTable', () => ({
  default: ({ data, isLoading, error }: any) => (
    <div data-testid="scheduler-table">
      Scheduler Table
    </div>
  ),
}));

vi.mock('@/components/ui/sidebar', () => ({
  default: () => <div data-testid="analytics-sidebar">Analytics Sidebar</div>,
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
    
    // Mock successful API responses
    (global.fetch as any).mockImplementation((url: string) => {
      if (url === '/api/ta-scheduler/data') {
        return Promise.resolve({
          ok: true,
          json: async () => ({ courseData: [] }),
        });
      }
      if (url.startsWith('/api/admin/terms')) {
        return Promise.resolve({
          ok: true,
          json: async () => [{ name: 'Test Term' }],
        });
      }
      return Promise.resolve({
        ok: true,
        json: async () => ({}),
      });
    });
  });

  it('renders the TA Scheduler dashboard', async () => {
    render(<TASchedulerPage />);
    
    // Wait for the loading state to disappear and component to render
    await waitFor(() => {
      expect(screen.getByTestId('header')).toBeInTheDocument();
    }, { timeout: 5000 });
    
    // Check that the main components are rendered
    expect(screen.getByTestId('analytics-sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('ta-scheduler-summary-cards')).toBeInTheDocument();
    expect(screen.getByTestId('scheduler-filters')).toBeInTheDocument();
    expect(screen.getByTestId('scheduler-table')).toBeInTheDocument();
  });
}); 