import { render, screen, waitFor } from '@testing-library/react';
import ApplicationsPage from '@/app/student-dashboard/applications/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Create a push spy to use in tests
const push = vi.fn();

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/student-dashboard/applications',
}));

describe('ApplicationsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    push.mockClear();
  });

  it('redirects to login if not authenticated', async () => {
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(screen.queryByText('Applications')).not.toBeInTheDocument();
    });
  });

  it('renders for authenticated TA/student', async () => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', roles: ['student'] }));
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('Applications')).toBeInTheDocument();
    });
  });

  it('redirects non-TA roles to their dashboards', async () => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', roles: ['admin'] }));
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(push).toHaveBeenCalled();
    });
  });
}); 