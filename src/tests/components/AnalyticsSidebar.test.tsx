import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import AnalyticsSidebar from '../../components/ui/sidebar';

// Mock Next.js Link component
vi.mock('next/link', () => ({
  default: ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  ),
}));

describe('AnalyticsSidebar', () => {
  it('should render the sidebar with correct logo and admin badge', () => {
    render(<AnalyticsSidebar />);

    expect(screen.getByText('MASHER')).toBeInTheDocument();
    expect(screen.getByText('Admin')).toBeInTheDocument();
  });

  it('should render the sidebar as an aside element', () => {
    render(<AnalyticsSidebar />);

    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toBeInTheDocument();
  });

  it('should have the correct CSS classes for styling', () => {
    render(<AnalyticsSidebar />);
    
    const sidebar = screen.getByRole('complementary');
    expect(sidebar).toHaveClass('sticky', 'top-0', 'h-screen', 'w-64', 'bg-white', 'border-r', 'border-[#dfdfdf]', 'flex', 'flex-col');
  });

  it('should render the logo header section', () => {
    render(<AnalyticsSidebar />);
    
    const logo = screen.getByText('MASHER');
    expect(logo).toHaveClass('font-bold', 'text-2xl', 'flex', 'items-center');
  });

  it('should render the admin badge with correct styling', () => {
    render(<AnalyticsSidebar />);
    
    const adminBadge = screen.getByText('Admin');
    expect(adminBadge).toHaveClass('text-xs', 'ml-2', 'bg-pink-100', 'text-pink-600', 'px-2', 'py-1', 'rounded-lg');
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
}); 