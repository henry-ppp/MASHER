import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ApplicationsPage from '@/app/student-dashboard/applications/page';
import { GlobalLogoutModalProvider } from '@/components/ui/GlobalLogoutModal';

// Create a push spy to use in tests
const push = vi.fn();

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  usePathname: () => '/student-dashboard/applications',
}));

describe('Student Applications Page (integration)', () => {
  beforeEach(() => {
    localStorage.setItem('token', 'test-token');
    localStorage.setItem('user', JSON.stringify({ id: '1', roles: ['student'] }));
    push.mockClear();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('renders the sidebar and applications list', async () => {
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('Applications')).toBeInTheDocument();
      expect(screen.getByText('Recent Applications')).toBeInTheDocument();
      expect(screen.getByText('2025W1')).toBeInTheDocument();
      expect(screen.getByText('2025W2')).toBeInTheDocument();
    });
  });

  it('shows sidebar details when a term is selected', async () => {
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('2025W1')).toBeInTheDocument();
    });
    fireEvent.click(screen.getByText('View Application'));
    await waitFor(() => {
      expect(screen.getByText('2025W1 Application')).toBeInTheDocument();
    });
  });

  it('shows assignment summary modal when small view button is clicked', async () => {
    render(
      <GlobalLogoutModalProvider>
        <ApplicationsPage />
      </GlobalLogoutModalProvider>
    );
    await waitFor(() => {
      expect(screen.getByText('2025W1')).toBeInTheDocument();
    });
    const viewButtons = screen.getAllByText('View');
    fireEvent.click(viewButtons[0]);
    await waitFor(() => {
      expect(screen.getByText('TA Assignment Summary')).toBeInTheDocument();
    });
  });
}); 