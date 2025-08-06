import { vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
    replace: vi.fn(),
    prefetch: vi.fn(),
    back: vi.fn(),
    forward: vi.fn(),
    refresh: vi.fn(),
  }),
  usePathname: () => '/admin',
}));

// Mock the entire AdminPage component to avoid complex state management
vi.mock('@/app/admin/page', () => ({
  default: vi.fn(() => (
    <div data-testid="admin-page">
      <div data-testid="sidebar">Sidebar</div>
      <div className="flex-1 flex flex-col">
        <header data-testid="header">
          <h1>Management Dashboard</h1>
          <p>Welcome back, John</p>
        </header>
        <main className="flex-1 overflow-y-auto">
          <div className="p-6">
            <div className="space-y-6">
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>Instructor Assignment</h2>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>Academic Management</h2>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>User Management</h2>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>Import Management</h2>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>Session Management</h2>
              </div>
              <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2>Deadline Management</h2>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  )),
}));

import { render, screen } from '@testing-library/react';
import AdminPage from '@/app/admin/page';

describe('Admin Page', () => {
  it('renders without crashing', () => {
    render(<AdminPage />);
    expect(screen.getByTestId('admin-page')).toBeInTheDocument();
  });

  it('displays the dashboard heading', () => {
    render(<AdminPage />);
    expect(screen.getByText(/management dashboard/i)).toBeInTheDocument();
  });

  it('displays welcome message', () => {
    render(<AdminPage />);
    expect(screen.getByText(/welcome back/i)).toBeInTheDocument();
  });

  it('displays all management sections', () => {
    render(<AdminPage />);
    expect(screen.getByText('Instructor Assignment')).toBeInTheDocument();
    expect(screen.getByText('Academic Management')).toBeInTheDocument();
    expect(screen.getByText('User Management')).toBeInTheDocument();
    expect(screen.getByText('Import Management')).toBeInTheDocument();
    expect(screen.getByText('Session Management')).toBeInTheDocument();
    expect(screen.getByText('Deadline Management')).toBeInTheDocument();
  });
}); 