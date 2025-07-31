import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UserManagement } from '@/components/admin/sections/UserManagement';
import { db } from '@/db/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { eq } from 'drizzle-orm';

// Mock fetch
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage
const mockLocalStorage = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
};
Object.defineProperty(window, 'localStorage', { value: mockLocalStorage });

// Mock ResizeObserver
global.ResizeObserver = vi.fn().mockImplementation(() => ({
  observe: vi.fn(),
  unobserve: vi.fn(),
  disconnect: vi.fn(),
}));

// Mock ResizeObserver at module level
class ResizeObserver {
  constructor(callback: ResizeObserverCallback) {
    this.callback = callback;
  }

  private callback: ResizeObserverCallback;

  observe() {
    // Call the callback with a mock entry
    this.callback(
      [
        {
          target: document.createElement('div'),
          contentRect: {
            x: 0,
            y: 0,
            width: 100,
            height: 100,
            top: 0,
            right: 100,
            bottom: 100,
            left: 0,
            toJSON: () => ({
              x: 0,
              y: 0,
              width: 100,
              height: 100,
              top: 0,
              right: 100,
              bottom: 100,
              left: 0,
            }),
          },
          borderBoxSize: [{ blockSize: 100, inlineSize: 100 }],
          contentBoxSize: [{ blockSize: 100, inlineSize: 100 }],
          devicePixelContentBoxSize: [{ blockSize: 100, inlineSize: 100 }],
        },
      ],
      this
    );
  }

  unobserve() {}
  disconnect() {}
}

// Define ResizeObserver at module level
Object.defineProperty(globalThis, 'ResizeObserver', {
  writable: true,
  configurable: true,
  value: ResizeObserver,
});

describe('UserManagement', () => {
  const mockUsers = [
    {
      id: '1',
      ubcEmail: 'test1@ubc.ca',
      username: 'testuser1',
      legalFirst: 'Test',
      legalLast: 'User1',
      preferredName: 'Testy',
      phone: '1234567890',
      isVerified: true,
      isDeleted: false,
      roles: ['student'],
    },
    {
      id: '2',
      ubcEmail: 'test2@ubc.ca',
      username: 'testuser2',
      legalFirst: 'Test',
      legalLast: 'User2',
      preferredName: 'Testy2',
      phone: '1234567891',
      isVerified: true,
      isDeleted: false,
      roles: ['admin'],
    },
  ];

  beforeEach(() => {
    vi.clearAllMocks();
    // Mock user data in localStorage
    mockLocalStorage.getItem.mockImplementation((key) => {
      if (key === 'user') {
        return JSON.stringify({ id: 'test-user-id', roles: ['admin'] });
      }
      if (key === 'token') {
        return 'mock-token';
      }
      return null;
    });
    
    // Mock successful API response
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockUsers,
    });
  });

  it('should render user management interface', async () => {
    render(<UserManagement />);

    // Check if the main elements are rendered
    expect(screen.getByText('List of Users')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search users...')).toBeInTheDocument();
    expect(screen.getByText('Add User')).toBeInTheDocument();

    // Wait for users to be loaded
    await waitFor(() => {
      expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
      expect(screen.getByText('test2@ubc.ca')).toBeInTheDocument();
    });
  });

  it('should filter users based on search query', async () => {
    render(<UserManagement />);

    // Wait for users to be loaded
    await waitFor(() => {
      expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
    });

    // Search for a specific user
    const searchInput = screen.getByPlaceholderText('Search users...');
    fireEvent.change(searchInput, { target: { value: 'testuser1' } });

    // Check if only the matching user is shown
    expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
    expect(screen.queryByText('test2@ubc.ca')).not.toBeInTheDocument();
  });

  it('should open add user dialog and create a new user', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockUsers),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          id: '3',
          ubcEmail: 'newuser@ubc.ca',
          username: 'newuser',
          legalFirst: 'New',
          legalLast: 'User',
          roles: ['student'],
        }),
      });

    render(<UserManagement />);

    // Wait for initial users to load
    await waitFor(() => {
      expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
    });

    // Click add user button
    fireEvent.click(screen.getByText('Add User'));

    // Wait for dialog to open
    await waitFor(() => {
      expect(screen.getByLabelText('UBC Email')).toBeInTheDocument();
    });

    // Fill in the form
    fireEvent.change(screen.getByLabelText('UBC Email'), {
      target: { value: 'newuser@ubc.ca' },
    });
    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'newuser' },
    });
    fireEvent.change(screen.getByLabelText('Legal First Name'), {
      target: { value: 'New' },
    });
    fireEvent.change(screen.getByLabelText('Legal Last Name'), {
      target: { value: 'User' },
    });

    // Submit the form
    fireEvent.click(screen.getByText('Create'));

    // Check if the API was called correctly
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token',
        },
        body: JSON.stringify({
          ubcEmail: 'newuser@ubc.ca',
          username: 'newuser',
          legalFirst: 'New',
          legalLast: 'User',
          preferredName: '',
          phone: '',
          roles: [],
        }),
      });
    });
  });

  it('should handle user deletion', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockUsers),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({ id: '1', isDeleted: true }),
      });

    // Mock window.confirm
    const mockConfirm = vi.fn(() => true);
    window.confirm = mockConfirm;

    render(<UserManagement />);

    // Wait for users to be loaded
    await waitFor(() => {
      expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
    });

    // Click delete button for the first user
    const deleteButtons = screen.getAllByText('Delete');
    fireEvent.click(deleteButtons[0]);

    // Check if confirm dialog was shown
    expect(mockConfirm).toHaveBeenCalledWith('Are you sure you want to delete this user?');

    // Check if the API was called correctly
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/users?id=1', {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer mock-token',
        },
      });
    });
  });

  it('should handle user editing', async () => {
    mockFetch
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve(mockUsers),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: () => Promise.resolve({
          ...mockUsers[0],
          username: 'updateduser',
        }),
      });

    render(<UserManagement />);

    // Wait for users to be loaded
    await waitFor(() => {
      expect(screen.getByText('test1@ubc.ca')).toBeInTheDocument();
    });

    // Click edit button for the first user
    const editButtons = screen.getAllByText('Edit');
    fireEvent.click(editButtons[0]);

    // Wait for dialog to open
    await waitFor(() => {
      expect(screen.getByLabelText('Username')).toBeInTheDocument();
    });

    // Update the username
    fireEvent.change(screen.getByLabelText('Username'), {
      target: { value: 'updateduser' },
    });

    // Submit the form
    fireEvent.click(screen.getByText('Update'));

    // Check if the API was called correctly
    await waitFor(() => {
      expect(mockFetch).toHaveBeenCalledWith('/api/admin/users?id=1', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': 'Bearer mock-token',
        },
        body: JSON.stringify({
          ubcEmail: 'test1@ubc.ca',
          username: 'updateduser',
          legalFirst: 'Test',
          legalLast: 'User1',
          preferredName: 'Testy',
          phone: '1234567890',
          roles: ['student'],
        }),
      });
    });
  });
}); 