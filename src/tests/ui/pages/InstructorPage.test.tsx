import React from 'react';
import { render, screen } from '@testing-library/react';
import InstructorDashboard from '@/app/instructor/page';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}));

describe('Instructor Page', () => {
  it('renders the instructor loading animation', () => {
    render(<InstructorDashboard />);
    // Check for the unique loading message
    expect(screen.getByText(/preparing your workspace/i)).toBeInTheDocument();
    // Check for the heading
    expect(screen.getByRole('heading', { name: /instructor dashboard/i })).toBeInTheDocument();
  });
}); 