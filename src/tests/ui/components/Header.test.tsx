import { render, screen } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Header from '@/components/scheduler/ta-assigning/Header';

// Mock the child components
vi.mock('@/components/NotificationsButton', () => ({
  NotificationsButton: () => <div data-testid="notifications-button">Notifications</div>,
}));

vi.mock('@/components/ProfileButton', () => ({
  default: () => <div data-testid="profile-button">Profile</div>,
}));

describe('Header', () => {
  it('should render the header with correct title and components', () => {
    render(<Header />);

    // Check if the header element is rendered
    const header = screen.getByRole('banner');
    expect(header).toBeInTheDocument();

    // Check if the title is rendered correctly
    expect(screen.getByRole('heading', { name: /TA Scheduler Dashboard/i, level: 1 })).toBeInTheDocument();

    // Check if the child components are rendered
    expect(screen.getByTestId('notifications-button')).toBeInTheDocument();
    expect(screen.getByTestId('profile-button')).toBeInTheDocument();
  });

  it('should have the correct CSS classes for styling', () => {
    render(<Header />);
    
    const header = screen.getByRole('banner');
    expect(header).toHaveClass('sticky', 'top-0', 'z-10', 'bg-white', 'border-b', 'border-gray-200', 'px-8', 'py-4', 'flex', 'justify-between', 'items-center');
  });

  it('should have the correct heading level and text', () => {
    render(<Header />);
    
    const heading = screen.getByRole('heading', { level: 1 });
    expect(heading).toHaveTextContent('TA Scheduler Dashboard');
    expect(heading).toHaveClass('text-2xl', 'font-bold');
  });
}); 