import React from 'react';
import { render, screen } from '@testing-library/react';
import ProfilePage from '@/app/profile/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Mock next/navigation to avoid context errors
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  usePathname: () => '/profile',
}));

describe('Profile Page', () => {
  it('renders the profile page', () => {
    render(
      <GlobalLogoutModalProvider>
        <ProfilePage />
      </GlobalLogoutModalProvider>
    );
    // Check for the main heading
    expect(screen.getByRole('heading', { name: /profile settings/i })).toBeInTheDocument();
  });
}); 