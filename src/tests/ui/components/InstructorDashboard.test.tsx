import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useRouter } from 'next/navigation';
import InstructorDashboard from '@/app/instructor/page';
import { useToast } from '@/components/ui/use-toast';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

// Mock the toast hook
vi.mock('@/components/ui/use-toast', () => ({
  useToast: vi.fn(),
}));

// Mock the sidebar component
vi.mock('@/components/ui/sidebar', () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));

// Mock the profile button component
vi.mock('@/components/ProfileButton', () => ({
  default: () => <div data-testid="profile-button">Profile</div>,
}));

// Mock the TA request form component
vi.mock('@/components/instructor/TARequestForm', () => ({
  default: () => <div data-testid="ta-request-form">TA Request Form</div>,
}));

// Mock fetch
global.fetch = vi.fn();

describe('InstructorDashboard', () => {
  const mockRouter = {
    push: vi.fn(),
  };

  const mockToast = {
    toast: vi.fn(),
  };

  const mockUser = {
    id: 'user-123',
    legal_first_name: 'John',
    preferred_name: 'Johnny',
    roles: ['instructor'],
  };

  const mockOfferings = [
    {
      id: 'offering-1',
      section: '001',
      seats: 50,
      status: 'open',
      course: {
        id: 'course-1',
        subject: 'COSC',
        number: '322',
        title: 'Software Engineering',
        description: 'Introduction to software engineering principles',
      },
      term: {
        id: 'term-1',
        code: '2025W1',
        name: 'Winter 2025',
        startDate: '2025-01-06',
        endDate: '2025-04-11',
      },
    },
    {
      id: 'offering-2',
      section: '002',
      seats: 30,
      status: 'closed',
      course: {
        id: 'course-2',
        subject: 'COSC',
        number: '304',
        title: 'Databases',
        description: 'Database design and implementation',
      },
      term: {
        id: 'term-1',
        code: '2025W1',
        name: 'Winter 2025',
        startDate: '2025-01-06',
        endDate: '2025-04-11',
      },
    },
  ];

  const mockRequests = [
    {
      id: 'request-1',
      offeringId: 'offering-1',
      status: 'draft',
      numberOfTAs: 2,
      totalHours: 40,
      requiredSkills: ['Python', 'JavaScript'],
      requestedAt: '2025-01-15T10:00:00Z',
      updatedAt: '2025-01-15T10:00:00Z',
      isDeleted: false,
      deletedAt: null,
    },
    {
      id: 'request-2',
      offeringId: 'offering-1',
      status: 'submitted',
      numberOfTAs: 1,
      totalHours: 20,
      requiredSkills: ['React', 'TypeScript'],
      requestedAt: '2025-01-10T10:00:00Z',
      updatedAt: '2025-01-10T10:00:00Z',
      isDeleted: false,
      deletedAt: null,
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
    (useToast as any).mockReturnValue(mockToast);
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify(mockUser);
          }
          if (key === 'token') {
            return 'mock-token';
          }
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    // Mock fetch responses
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      });
  });

  it('renders instructor dashboard with user data', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Instructor Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Welcome back, Johnny')).toBeInTheDocument();
    });
  });

  it('redirects non-instructors to login', () => {
    const nonInstructorUser = { ...mockUser, roles: ['student'] };
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify(nonInstructorUser);
          }
          return null;
        }),
      },
      writable: true,
    });

    render(<InstructorDashboard />);
    expect(mockRouter.push).toHaveBeenCalledWith('/login');
  });

  it('displays loading state initially', () => {
    (fetch as any).mockImplementation(() => new Promise(() => {})); // Never resolves

    render(<InstructorDashboard />);
    expect(screen.getByRole('status')).toBeInTheDocument();
  });

  it('displays statistics cards with correct data', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      // Check that stats cards are rendered
      expect(screen.getByText('Overview')).toBeInTheDocument();
      expect(screen.getByText('Active Courses')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument(); // 1 active course
      expect(screen.getByText('of 2 total')).toBeInTheDocument(); // 2 total courses
      expect(screen.getByText('Draft Requests')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument(); // 1 draft request
      expect(screen.getByText('Pending Requests')).toBeInTheDocument();
      expect(screen.getByText('1')).toBeInTheDocument(); // 1 pending request
    });
  });

  it('displays alert when no active courses', async () => {
    const noActiveOfferings = mockOfferings.map(off => ({ ...off, status: 'closed' }));
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => noActiveOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockRequests,
      });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('No Active Courses:')).toBeInTheDocument();
      expect(screen.getByText(/You don't have any course offerings/)).toBeInTheDocument();
    });
  });

  it('displays alert when there are draft requests', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Draft Requests:')).toBeInTheDocument();
      expect(screen.getByText(/You have 1 draft TA request/)).toBeInTheDocument();
    });
  });

  it('handles API errors gracefully', async () => {
    (fetch as any).mockRejectedValue(new Error('Network error'));

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Error Loading Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Network error while loading data')).toBeInTheDocument();
      expect(screen.getByText('Retry')).toBeInTheDocument();
    });
  });

  it('handles API response errors', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: false,
        status: 500,
        json: async () => ({ error: 'Internal server error' }),
      });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Error Loading Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Failed to load instructor data')).toBeInTheDocument();
    });
  });

  it('refreshes data when refresh button is clicked', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Refresh')).toBeInTheDocument();
    });

    const refreshButton = screen.getByText('Refresh');
    fireEvent.click(refreshButton);

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(4); // Initial load + refresh
    });
  });

  it('displays TA request form', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('ta-request-form')).toBeInTheDocument();
    });
  });

  it('displays sidebar and profile button', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('sidebar')).toBeInTheDocument();
      expect(screen.getByTestId('profile-button')).toBeInTheDocument();
    });
  });

  it('handles missing authentication token', async () => {
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify(mockUser);
          }
          if (key === 'token') {
            return null; // No token
          }
          return null;
        }),
      },
      writable: true,
    });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('Error Loading Dashboard')).toBeInTheDocument();
      expect(screen.getByText('Authentication token not found')).toBeInTheDocument();
    });
  });

  it('calculates statistics correctly', async () => {
    const mixedRequests = [
      { ...mockRequests[0], status: 'draft' },
      { ...mockRequests[1], status: 'submitted' },
      { 
        id: 'request-3',
        offeringId: 'offering-1',
        status: 'filled',
        numberOfTAs: 1,
        totalHours: 15,
        requiredSkills: ['Java'],
        requestedAt: '2025-01-05T10:00:00Z',
        updatedAt: '2025-01-05T10:00:00Z',
        isDeleted: false,
        deletedAt: null,
      },
      {
        id: 'request-4',
        offeringId: 'offering-1',
        status: 'cancelled',
        numberOfTAs: 1,
        totalHours: 10,
        requiredSkills: ['C++'],
        requestedAt: '2025-01-01T10:00:00Z',
        updatedAt: '2025-01-01T10:00:00Z',
        isDeleted: false,
        deletedAt: null,
      },
    ];

    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOfferings,
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mixedRequests,
      });

    render(<InstructorDashboard />);

    await waitFor(() => {
      // Check that all status types are counted correctly
      expect(screen.getByText('1')).toBeInTheDocument(); // Draft requests
      expect(screen.getByText('1')).toBeInTheDocument(); // Pending requests  
      expect(screen.getByText('1')).toBeInTheDocument(); // Filled requests
      expect(screen.getByText('1')).toBeInTheDocument(); // Cancelled requests
      expect(screen.getByText('4')).toBeInTheDocument(); // Total requests
    });
  });

  it('handles empty data gracefully', async () => {
    (fetch as any)
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [], // No offerings
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => [], // No requests
      });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText('0')).toBeInTheDocument(); // No active courses
      expect(screen.getByText('of 0 total')).toBeInTheDocument(); // No total courses
      expect(screen.getByText('0')).toBeInTheDocument(); // No draft requests
      expect(screen.getByText('0')).toBeInTheDocument(); // No pending requests
      expect(screen.getByText('0')).toBeInTheDocument(); // No filled requests
      expect(screen.getByText('0')).toBeInTheDocument(); // No cancelled requests
      expect(screen.getByText('0')).toBeInTheDocument(); // No total requests
    });
  });
}); 