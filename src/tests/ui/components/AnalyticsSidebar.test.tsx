import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import AnalyticsSidebar from '@/components/ui/updateSidebar';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock Next.js Link component
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

// Mock next/navigation to include both usePathname and useRouter
vi.mock('next/navigation', () => ({
  usePathname: () => '/dashboard',
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
}));

// Mock localStorage for user roles
beforeEach(() => {
  localStorage.setItem('user', JSON.stringify({ id: '1', roles: ['student'] }));
});
afterEach(() => {
  localStorage.clear();
});

describe('AnalyticsSidebar', () => {
  it('should render the sidebar with correct logo and admin badge', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );

    expect(screen.getByText('MASHER')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
  });

  it('should render the sidebar as an aside element', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );

    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toBeInTheDocument();
  });

  it('should have the correct CSS classes for styling', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );
    
    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toHaveClass('w-64', 'flex', 'flex-col', 'h-screen', 'flex-shrink-0');
  });

  it('should render the logo header section', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );
    
    const logo = screen.getByText('MASHER');
    expect(logo).toBeInTheDocument();
  });

  it('should render the admin badge with correct styling', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );
    
    const userBadge = screen.getByText('User');
    expect(userBadge).toHaveClass('text-xs', 'px-2', 'py-1', 'rounded-full');
  });

  it('should render navigation links', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );

    // Check for some common navigation elements that should be present
    // Note: The exact navigation items depend on the component implementation
    // This test checks for the basic structure
    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
  });

  it('should have the correct structure with header and navigation', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );

    // Check that the sidebar has the expected structure
    const sidebar = screen.getByRole('complementary');
    const logoSection = screen.getByText('MASHER').closest('div');
    const navSection = screen.getByRole('navigation');

    expect(sidebar).toContainElement(logoSection);
    expect(sidebar).toContainElement(navSection);
  });

  it('does not render the Profile button for students', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('renders Dashboard and TA Application links for students', () => {
    render(
      <GlobalLogoutModalProvider>
        <AnalyticsSidebar />
      </GlobalLogoutModalProvider>
    );
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('TA Application')).toBeInTheDocument();
  });
}); 