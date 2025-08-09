import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { useToast } from '@/components/ui/use-toast';
import TARequestForm from '@/components/instructor/TARequestForm';

// Mock the toast hook
vi.mock('@/components/ui/use-toast', () => ({
  useToast: vi.fn(),
}));

// Mock fetch
global.fetch = vi.fn();

// Mock scrollIntoView for Radix UI components
Element.prototype.scrollIntoView = vi.fn();

describe('TARequestForm', () => {
  const mockToast = {
    toast: vi.fn(),
  };

  const mockOnRequestsChange = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    (useToast as any).mockReturnValue(mockToast);
    
    // Mock localStorage
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: vi.fn(() => JSON.stringify({ id: 'test-user-id', roles: ['instructor'] })),
        setItem: vi.fn(),
        removeItem: vi.fn(),
        clear: vi.fn(),
      },
      writable: true,
    });
  });

  it('renders the new TA request form', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText(/New TA Request/)).toBeInTheDocument();
      expect(screen.getByText(/Fill out the form below to request Teaching Assistants for your course/)).toBeInTheDocument();
    });
  });

  it('displays course offering field', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText(/Course Offering \*/)).toBeInTheDocument();
      expect(screen.getByText(/No courses assigned/)).toBeInTheDocument();
    });
  });

  it('displays number of TAs field', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText(/Number of TAs/)).toBeInTheDocument();
      expect(screen.getByText(/2 TAs/)).toBeInTheDocument();
      // Check that there are multiple "Minimum allocation per request" elements
      expect(screen.getAllByText(/Minimum allocation per request/).length).toBeGreaterThan(0);
    });
  });

  it('displays total hours required field', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText(/Total Hours Required/)).toBeInTheDocument();
      expect(screen.getByText(/24 hours/)).toBeInTheDocument();
      // Check that there are multiple "Minimum allocation per request" elements
      expect(screen.getAllByText(/Minimum allocation per request/).length).toBeGreaterThan(0);
    });
  });

  it('displays required skills field', async () => {
    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    await waitFor(() => {
      expect(screen.getByText(/Required Skills \*/)).toBeInTheDocument();
    });
  });

  it('works without onRequestsChange callback', async () => {
    render(<TARequestForm />);

    await waitFor(() => {
      expect(screen.getByText(/New TA Request/)).toBeInTheDocument();
    });
  });

  it('handles network errors gracefully', async () => {
    // Clear previous mocks and set up network error
    vi.clearAllMocks();
    (global.fetch as any).mockRejectedValue(new Error('Network error'));

    render(<TARequestForm onRequestsChange={mockOnRequestsChange} />);

    // Just check that the component renders without crashing
    await waitFor(() => {
      expect(screen.getByText(/New TA Request/)).toBeInTheDocument();
    });
  });
}); 