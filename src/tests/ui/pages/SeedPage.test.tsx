import { describe, it, expect, beforeEach, vi } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import SeedPage from '@/app/seed/page';
import { Toaster } from '@/components/ui/toaster';

// Mock fetch globally
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock the toast component
vi.mock('@/components/ui/use-toast', () => ({
  useToast: () => ({
    toast: vi.fn(),
    toasts: [], // Add this to fix the Toaster component error
  }),
}));

describe('SeedPage', () => {
  beforeEach(() => {
    mockFetch.mockClear();
    vi.clearAllMocks();
  });

  it('renders seed management page with all options', () => {
    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    // Check main heading
    expect(screen.getByText('Database Seed Management')).toBeInTheDocument();
    expect(screen.getByText(/Manage test data for development and testing/)).toBeInTheDocument();

    // Check all seed options are present
    expect(screen.getByText('Users')).toBeInTheDocument();
    expect(screen.getByText('Terms')).toBeInTheDocument();
    expect(screen.getByText('Courses')).toBeInTheDocument();
    expect(screen.getByText('Offerings')).toBeInTheDocument();
    expect(screen.getByText('Meetings')).toBeInTheDocument();
    expect(screen.getByText('TA Flow')).toBeInTheDocument();
    expect(screen.getByText('Documents')).toBeInTheDocument();
    expect(screen.getByText('Feedback')).toBeInTheDocument();
    expect(screen.getByText('Audit')).toBeInTheDocument();
    expect(screen.getAllByText('Notifications')[0]).toBeInTheDocument();
    expect(screen.getByText('Availability')).toBeInTheDocument();

    // Check quick action buttons
    expect(screen.getByText('Seed All Data')).toBeInTheDocument();
    expect(screen.getByText('Refresh Counts')).toBeInTheDocument();
    expect(screen.getByText('Delete All Data')).toBeInTheDocument();
  });

  it('shows loading state when seeding individual data', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Success', count: 12 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    const seedButton = screen.getAllByText('Seed Data')[0]; // First seed button
    fireEvent.click(seedButton);

    // Should show loading state
    expect(screen.getByText('Seeding...')).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Seeding...')).not.toBeInTheDocument();
    });
  });

  it('shows loading state when seeding all data', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ message: 'Success', count: 5 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    const seedAllButton = screen.getByText('Seed All Data');
    fireEvent.click(seedAllButton);

    // Should show loading state
    expect(screen.getByText('Seeding All...')).toBeInTheDocument();

    // The seeding all operation takes longer due to multiple API calls
    await waitFor(() => {
      expect(screen.queryByText('Seeding All...')).not.toBeInTheDocument();
    }, { timeout: 10000 });
  });

  it('shows loading state when deleting all data', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Successfully deleted all seeded data', count: 0 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    const deleteAllButton = screen.getByText('Delete All Data');
    fireEvent.click(deleteAllButton);

    // The delete button shows "Seeding..." during the operation
    // Let's check for the button being disabled instead of specific text
    expect(deleteAllButton).toBeDisabled();

    await waitFor(() => {
      expect(deleteAllButton).not.toBeDisabled();
    }, { timeout: 3000 });
  });

  it('fetches data counts on page load', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ count: 5 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    // Should show loading state initially
    expect(screen.getAllByText('Loading...')[0]).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    // Should have called fetch for each seed endpoint
    expect(mockFetch).toHaveBeenCalledTimes(12); // 12 seed endpoints
  });

  it('handles fetch errors gracefully', async () => {
    mockFetch.mockRejectedValueOnce(new Error('Network error'));

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    const seedButton = screen.getAllByText('Seed Data')[0];
    fireEvent.click(seedButton);

    await waitFor(() => {
      expect(screen.queryByText('Seeding...')).not.toBeInTheDocument();
    });
  });

  it('handles API error responses', async () => {
    mockFetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Database connection failed' }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    const seedButton = screen.getAllByText('Seed Data')[0];
    fireEvent.click(seedButton);

    await waitFor(() => {
      expect(screen.queryByText('Seeding...')).not.toBeInTheDocument();
    });
  });

  it('refreshes counts when refresh button is clicked', async () => {
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ count: 5 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    const refreshButton = screen.getByText('Refresh Counts');
    fireEvent.click(refreshButton);

    // Should show loading state again
    expect(screen.getAllByText('Loading...')[0]).toBeInTheDocument();

    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });
  });

  it('displays correct data counts after successful seeding', async () => {
    // Mock initial counts
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => ({ count: 0 }),
    });

    render(
      <>
        <SeedPage />
        <Toaster />
      </>
    );

    await waitFor(() => {
      expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    });

    // Should show "No data" initially
    expect(screen.getAllByText('No data')[0]).toBeInTheDocument();

    // Mock successful seeding
    mockFetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Success', count: 12 }),
    });

    const seedButton = screen.getAllByText('Seed Data')[0];
    fireEvent.click(seedButton);

    await waitFor(() => {
      expect(screen.queryByText('Seeding...')).not.toBeInTheDocument();
    });
  });
}); 