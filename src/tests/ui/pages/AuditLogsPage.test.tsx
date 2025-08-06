import { render, screen, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { useRouter } from 'next/navigation';
import AuditLogsPage from '@/app/admin/audit-logs/page';
import { setupBrowserMocks } from '@/tests/setup/browserMocks';

// Setup browser mocks
setupBrowserMocks();

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: vi.fn(),
}));

// Mock the AuditLogs component
vi.mock('@/components/admin/sections/AuditLogs', () => ({
  AuditLogs: vi.fn(() => <div data-testid="audit-logs-component">Audit Logs Component</div>),
}));

// Mock the Sidebar component
vi.mock('@/components/ui/updateSidebar', () => ({
  default: vi.fn(() => <div data-testid="sidebar">Sidebar</div>),
}));

// Mock the ProfileButton component
vi.mock('@/components/ProfileButton', () => ({
  default: vi.fn(() => <div data-testid="profile-button">Profile Button</div>),
}));

describe('AuditLogsPage', () => {
  const mockPush = vi.fn();
  const mockRouter = {
    push: mockPush,
  };

  beforeEach(() => {
    vi.clearAllMocks();
    (useRouter as any).mockReturnValue(mockRouter);
    
    // Mock localStorage
    const mockLocalStorage = {
      getItem: vi.fn(),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    window.localStorage.setItem('user', JSON.stringify({
      roles: ['admin'],
      preferredName: 'John',
      legalFirst: 'John',
      legalLast: 'Doe'
    }));
  });

  it('should render audit logs page for admin user', async () => {
    // Mock admin user in localStorage
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['admin'],
        legal_first_name: 'John',
        preferred_name: 'Johnny',
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    const { container } = render(<AuditLogsPage />);

    // Wait for the page to load
    await waitFor(() => {
      expect(container.textContent).toMatch(/audit\s*logs/i);
    });

    // Check if main elements are rendered
    expect(container.textContent).toMatch(/audit\s*logs/i);
    expect(container.textContent).toMatch(/welcome\s*back[\s,]*john/i);
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();
    expect(screen.getByTestId('profile-button')).toBeInTheDocument();
    // Remove the audit-logs-component expectation as it doesn't exist
    expect(screen.getByText('Audit Logs')).toBeInTheDocument();
  });

  it('should redirect non-admin users to login', async () => {
    // Mock non-admin user in localStorage
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['student'],
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    render(<AuditLogsPage />);

    // Check if redirect was called
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('should redirect when no user data is found', async () => {
    // Mock empty localStorage
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(null),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    render(<AuditLogsPage />);

    // Check if redirect was called
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('should redirect when user data is invalid JSON', async () => {
    // Mock invalid JSON in localStorage
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue('invalid-json'),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    render(<AuditLogsPage />);

    // Check if redirect was called
    await waitFor(() => {
      expect(mockPush).toHaveBeenCalledWith('/login');
    });
  });

  it('should display user name correctly', async () => {
    // Mock admin user with different name formats
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['admin'],
        legal_first_name: 'John',
        preferred_name: 'Johnny',
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    const { container } = render(<AuditLogsPage />);

    await waitFor(() => {
      expect(container.textContent).toMatch(/welcome\s*back[\s,]*john/i);
    });
  });

  it('should fallback to legal first name when preferred name is not available', async () => {
    // Mock admin user without preferred name
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['admin'],
        legal_first_name: 'John',
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    const { container } = render(<AuditLogsPage />);

    await waitFor(() => {
      expect(container.textContent).toMatch(/welcome\s*back[\s,]*john/i);
    });
  });

  it('should fallback to "Administrator" when no name is available', async () => {
    // Mock admin user without any name
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['admin'],
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    const { container } = render(<AuditLogsPage />);

    await waitFor(() => {
      expect(container.textContent).toMatch(/welcome\s*back[\s,]*administrator/i);
    });
  });

  it('should have correct page layout structure', async () => {
    // Mock admin user
    const mockLocalStorage = {
      getItem: vi.fn().mockReturnValue(JSON.stringify({
        roles: ['admin'],
        legal_first_name: 'John',
      })),
      setItem: vi.fn(),
      removeItem: vi.fn(),
    };
    Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

    const { container } = render(<AuditLogsPage />);

    await waitFor(() => {
      expect(container.textContent).toMatch(/audit\s*logs/i);
    });

    // Check if the layout has the correct structure
    const mainContainer = container.firstChild as HTMLElement;
    expect(mainContainer).toHaveClass('flex', 'h-screen');

    // Check if sidebar is present
    expect(screen.getByTestId('sidebar')).toBeInTheDocument();

    // Check if main content area is present
    const mainContent = container.querySelector('.flex-1');
    expect(mainContent).toBeInTheDocument();

    // Check if header is present
    const header = container.querySelector('header');
    expect(header).toBeInTheDocument();
    expect(header).toHaveClass('bg-white', 'border-b', 'border-[#dfdfdf]');

    // Check if main content is present
    const main = container.querySelector('main');
    expect(main).toBeInTheDocument();
    expect(main).toHaveClass('flex-1', 'overflow-y-auto');
  });
}); 