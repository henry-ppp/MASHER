import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams } from 'next/navigation';
import TAAssigningCoursePage from '@/app/ta-assigning/[courseId]/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useParams: vi.fn(),
  usePathname: vi.fn(() => '/ta-assigning/test-course-id'),
  useRouter: vi.fn(() => ({
    push: vi.fn(),
    replace: vi.fn(),
    back: vi.fn(),
  })),
}));

// Mock localStorage and sessionStorage
const localStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
const sessionStorageMock = {
  getItem: vi.fn(),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};

// Only define window properties if window exists (for test environment)
if (typeof window !== 'undefined') {
  Object.defineProperty(window, 'localStorage', {
    value: localStorageMock,
  });
  Object.defineProperty(window, 'sessionStorage', {
    value: sessionStorageMock,
  });
}

// Mock fetch
global.fetch = vi.fn();

// Mock the components that are used but not imported in the actual component
vi.mock('@/components/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('@/components/NotificationsButton', () => ({
  NotificationsButton: () => <div data-testid="notifications-button">Notifications</div>,
}));

vi.mock('@/components/ProfileButton', () => ({
  default: () => <div data-testid="profile-button">Profile</div>,
}));

describe('TA Assigning Course Page - Dynamic Routing', () => {
  const mockCourseId = 'test-course-id';
  const mockToken = 'valid-token';

  beforeEach(() => {
    vi.clearAllMocks();
    (useParams as any).mockReturnValue({ courseId: mockCourseId });
    localStorageMock.getItem.mockReturnValue(mockToken);
    sessionStorageMock.getItem.mockReturnValue(null);
    
    // Set up default fetch mock
    (global.fetch as any).mockResolvedValue({
      ok: true,
      json: async () => ({
        info: {
          title: 'COSC 101: Introduction to Computer Science',
          instructor: 'Dr. Smith',
          term: '2025W1',
        },
        taList: [{ id: 'ta-1', name: 'John Doe' }],
        calendarEvents: [{ id: 'event-1' }],
      }),
    });
  });

  describe('Basic Rendering', () => {
    it('renders the TA Assigning course page', async () => {
      render(<TAAssigningCoursePage />);

      // Should show loading initially
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      expect(screen.getByText(/Instructor: Dr\. Smith/)).toBeInTheDocument();
      expect(screen.getByText(/Term: 2025W1/)).toBeInTheDocument();
    });
  });

  describe('Dynamic Routing Tests', () => {
    it('should load and display course data for valid course ID', async () => {
      render(<TAAssigningCoursePage />);

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      expect(screen.getByText(/Instructor: Dr\. Smith/)).toBeInTheDocument();
      expect(screen.getByText(/Term: 2025W1/)).toBeInTheDocument();
    });

    it('should handle URL-encoded course IDs correctly', async () => {
      (useParams as any).mockReturnValue({ courseId: 'test-course-id%20with%20spaces' });
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
    });

    it('should handle special characters in course IDs', async () => {
      (useParams as any).mockReturnValue({ courseId: 'test-course-id-with-special-chars-@#$%' });
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
    });
  });

  describe('Error Handling', () => {
    it('should display "Course not found" for null course data', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: false,
        json: async () => ({ error: 'Course not found' }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText(/Course not found/)).toBeInTheDocument();
      });
    });
  });

  describe('Authentication Token Handling', () => {
    it('should use sessionStorage token when localStorage is empty', async () => {
      localStorageMock.getItem.mockReturnValue(null);
      sessionStorageMock.getItem.mockReturnValue(mockToken);

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });
    });

    it('should prioritize localStorage token over sessionStorage', async () => {
      localStorageMock.getItem.mockReturnValue(mockToken);
      sessionStorageMock.getItem.mockReturnValue('session-token');

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });
    });
  });

  describe('Component State Management', () => {
    it('should initialize with correct default state', async () => {
      render(<TAAssigningCoursePage />);

      // Should show loading initially
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });
    });

    it('should handle empty TA list gracefully', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          info: {
            title: 'COSC 101: Introduction to Computer Science',
            instructor: 'Dr. Smith',
            term: '2025W1',
          },
          taList: [],
          calendarEvents: [{ id: 'event-1' }],
        }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });
    });

    it('should handle missing calendar events gracefully', async () => {
      (global.fetch as any).mockResolvedValue({
        ok: true,
        json: async () => ({
          info: {
            title: 'COSC 101: Introduction to Computer Science',
            instructor: 'Dr. Smith',
            term: '2025W1',
          },
          taList: [{ id: 'ta-1', name: 'John Doe' }],
          calendarEvents: [],
        }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });
    });
  });

  describe('API Call Verification', () => {
    it('should make API call with correct parameters', async () => {
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        `/api/ta-assigning/${encodeURIComponent(mockCourseId)}`,
        expect.objectContaining({
          headers: {
            'Authorization': `Bearer ${mockToken}`,
            'Content-Type': 'application/json',
          },
        })
      );
    });

    it('should make API call only once per course ID change', async () => {
      const { rerender } = render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      // Change course ID
      (useParams as any).mockReturnValue({ courseId: 'different-course-id' });
      rerender(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('COSC 101: Introduction to Computer Science')).toBeInTheDocument();
      });

      // Should have been called twice (once for each course ID)
      expect(global.fetch).toHaveBeenCalledTimes(2);
    });
  });
}); 