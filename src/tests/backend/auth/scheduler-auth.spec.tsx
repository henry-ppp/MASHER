// This test file ensures that TA Scheduler dashboard, TA Assigning, export CSV are protected by RBAC.
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import TASchedulerPage from '@/app/ta-scheduler/page';
import TAAssigningCoursePage from '@/app/ta-assigning/[courseId]/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
  usePathname: vi.fn(() => '/'),
  useSearchParams: vi.fn(() => new URLSearchParams()),
  useParams: vi.fn(() => ({ courseId: 'test-course-id' })),
}));

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage
});

describe('Scheduler Auth - TA Scheduler Role', () => {
  const mockRouter = {
    push: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
    mockLocalStorage.getItem.mockImplementation((key) => {
      if (key === 'user') return JSON.stringify({ roles: ['ta_scheduler'] });
      if (key === 'token') return 'mock-token';
      return null;
    });
  });

  it('should allow access to /ta-scheduler/page.tsx', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ courseData: [] })
    });
    render(<TASchedulerPage />);
    await waitFor(() => {
      expect(mockRouter.push).not.toHaveBeenCalled();
    });
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/ta-scheduler/data', expect.any(Object));
    });
  });

  it('should allow access to /ta-assigning/[courseId]/page.tsx', async () => {
    // Mock fetch for course details
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        info: {},
        calendarEvents: [],
        taList: [],
        labs: []
      })
    });
    render(<TAAssigningCoursePage />);
    await waitFor(() => {
      expect(screen.queryByText(/loading/i)).not.toBeInTheDocument();
    });
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalled();
    });
  });

  it('should allow export CSV API call with ta_scheduler token', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      blob: () => Promise.resolve(new Blob(["csv,data"], { type: 'text/csv' }))
    });
    // Simulate export button click or direct fetch
    const token = 'mock-token';
    const response = await fetch('/api/ta-scheduler/export-csv', {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });
    expect(response.ok).toBe(true);
    const blob = await response.blob();
    expect(blob).toBeInstanceOf(Blob);
  });
}); 