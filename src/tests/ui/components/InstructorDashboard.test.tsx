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
vi.mock('@/components/ui/updateSidebar', () => ({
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
  });

  it('renders the instructor dashboard', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/TA Request Management/)).toBeInTheDocument();
      expect(screen.getByText(/Manage Teaching Assistant requests for your courses/)).toBeInTheDocument();
    });
  });

  it('displays the history card', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/View Your TA Request History/)).toBeInTheDocument();
      expect(screen.getByText(/Check your overview and existing requests/)).toBeInTheDocument();
      expect(screen.getByText(/View History/)).toBeInTheDocument();
    });
  });

  it('displays the TA request form', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByTestId('ta-request-form')).toBeInTheDocument();
    });
  });

  it('redirects to login when user is not authenticated', async () => {
    // Mock localStorage to return no user
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => null),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/login');
    });
  });

  it('redirects to login when user has no instructor role', async () => {
    // Mock localStorage to return user without instructor role
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify({ ...mockUser, roles: ['student'] });
          }
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(mockRouter.push).toHaveBeenCalledWith('/login');
    });
  });

  it('allows admin users to access the dashboard', async () => {
    // Mock localStorage to return admin user
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify({ ...mockUser, roles: ['admin'] });
          }
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/TA Request Management/)).toBeInTheDocument();
      expect(mockRouter.push).not.toHaveBeenCalled();
    });
  });

  it('allows super admin users to access the dashboard', async () => {
    // Mock localStorage to return super admin user
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn((key) => {
          if (key === 'user') {
            return JSON.stringify({ ...mockUser, roles: ['super_admin'] });
          }
          return null;
        }),
        setItem: vi.fn(),
        removeItem: vi.fn(),
      },
      writable: true,
    });

    render(<InstructorDashboard />);

    await waitFor(() => {
      expect(screen.getByText(/TA Request Management/)).toBeInTheDocument();
      expect(mockRouter.push).not.toHaveBeenCalled();
    });
  });

  it('handles navigation to history page', async () => {
    render(<InstructorDashboard />);

    await waitFor(() => {
      const viewHistoryButton = screen.getByText(/View History/);
      fireEvent.click(viewHistoryButton);
      expect(mockRouter.push).toHaveBeenCalledWith('/instructor/history');
    });
  });

}); 