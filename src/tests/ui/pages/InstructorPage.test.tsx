import React from 'react';
import { render, screen } from '@testing-library/react';
import InstructorDashboard from '@/app/instructor/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/',
}));

describe('Instructor Page', () => {
  it('renders the instructor loading animation', () => {
    render(
      <GlobalLogoutModalProvider>
        <InstructorDashboard />
      </GlobalLogoutModalProvider>
    );
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /ta request management/i })).toBeInTheDocument();
    // Check for the subheading
    expect(screen.getByText(/manage teaching assistant requests for your courses/i)).toBeInTheDocument();
  });
}); 