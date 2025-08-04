import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AnalyticsSidebar from '@/components/ui/updateSidebar';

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
    render(<AnalyticsSidebar />);

    expect(screen.getByText('MASHER')).toBeInTheDocument();
    expect(screen.getByText('User')).toBeInTheDocument();
  });

  it('should render the sidebar as an aside element', () => {
    render(<AnalyticsSidebar />);

    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toBeInTheDocument();
  });

  it('should have the correct CSS classes for styling', () => {
    render(<AnalyticsSidebar />);
    
    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toHaveClass('w-64', 'bg-white', 'border-r', 'border-[#dfdfdf]', 'flex', 'flex-col', 'h-screen', 'flex-shrink-0');
  });

  it('should render the logo header section', () => {
    render(<AnalyticsSidebar />);
    
    const logo = screen.getByText('MASHER');
    expect(logo).toBeInTheDocument();
  });

  it('should render the admin badge with correct styling', () => {
    render(<AnalyticsSidebar />);
    
    const userBadge = screen.getByText('User');
    expect(userBadge).toHaveClass('text-xs', 'ml-2', 'px-2', 'py-1', 'rounded-lg', 'bg-cyan-100', 'text-cyan-600');
  });

  it('should render navigation links', () => {
    render(<AnalyticsSidebar />);

    // Check for some common navigation elements that should be present
    // Note: The exact navigation items depend on the component implementation
    // This test checks for the basic structure
    const nav = screen.getByRole('navigation');
    expect(nav).toBeInTheDocument();
  });

  it('should have the correct structure with header and navigation', () => {
    render(<AnalyticsSidebar />);

    // Check that the sidebar has the expected structure
    const sidebar = screen.getByRole('complementary');
    const logoSection = screen.getByText('MASHER').closest('div');
    const navSection = screen.getByRole('navigation');

    expect(sidebar).toContainElement(logoSection);
    expect(sidebar).toContainElement(navSection);
  });

  it('does not render the Profile button for students', () => {
    render(<AnalyticsSidebar />);
    expect(screen.queryByText('Profile')).not.toBeInTheDocument();
  });

  it('renders Dashboard and TA Application links for students', () => {
    render(<AnalyticsSidebar />);
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('TA Application')).toBeInTheDocument();
  });
}); 