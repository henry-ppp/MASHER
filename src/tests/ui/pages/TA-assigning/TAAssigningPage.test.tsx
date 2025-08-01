import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { useParams } from 'next/navigation';
import TAAssigningCoursePage from '@/app/ta-assigning/[courseId]/page';

// Mock next/navigation
vi.mock('next/navigation', () => ({
  useParams: vi.fn(),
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
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      expect(screen.getByTestId('course-title')).toHaveTextContent('COSC 101: Introduction to Computer Science');
      expect(screen.getByTestId('course-instructor')).toHaveTextContent('Dr. Smith');
      expect(screen.getByTestId('course-term')).toHaveTextContent('2025W1');
    });
  });

  describe('Dynamic Routing Tests', () => {
    it('should load and display course data for valid course ID', async () => {
      render(<TAAssigningCoursePage />);

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      expect(screen.getByTestId('course-title')).toHaveTextContent('COSC 101: Introduction to Computer Science');
      expect(screen.getByTestId('ta-list-length')).toHaveTextContent('1');
      expect(screen.getByTestId('events-count')).toHaveTextContent('1');
    });

    it('should handle URL-encoded course IDs correctly', async () => {
      const encodedCourseId = 'COSC%20101';
      (useParams as any).mockReturnValue({ courseId: encodedCourseId });
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      expect(screen.getByTestId('course-id')).toHaveTextContent(encodedCourseId);
    });

    it('should handle special characters in course IDs', async () => {
      const specialCourseId = 'COSC-101_Advanced';
      (useParams as any).mockReturnValue({ courseId: specialCourseId });
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      expect(screen.getByTestId('course-id')).toHaveTextContent(specialCourseId);
    });
  });

  describe('Error Handling', () => {
    it('should display "Course not found" for null course data', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => null,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText(`Course not found: ${mockCourseId}`)).toBeInTheDocument();
      });
    });
  });

  describe('Authentication Token Handling', () => {
    it('should use sessionStorage token when localStorage is empty', async () => {
      localStorageMock.getItem.mockReturnValue(null);
      sessionStorageMock.getItem.mockReturnValue('session-token');
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });
    });

    it('should prioritize localStorage token over sessionStorage', async () => {
      localStorageMock.getItem.mockReturnValue('local-token');
      sessionStorageMock.getItem.mockReturnValue('session-token');
      
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });
    });
  });

  describe('Component State Management', () => {
    it('should initialize with correct default state', async () => {
      render(<TAAssigningCoursePage />);

      // Should show loading initially
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });
    });

    it('should handle empty TA list gracefully', async () => {
      const emptyCourseData = {
        info: {
          title: 'COSC 101: Introduction to Computer Science',
          instructor: 'Dr. Smith',
          term: '2025W1',
        },
        taList: [],
        calendarEvents: [{ id: 'event-1' }],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => emptyCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('ta-list-length')).toBeInTheDocument();
      });

      expect(screen.getByTestId('ta-list-length')).toHaveTextContent('0');
    });

    it('should handle missing calendar events gracefully', async () => {
      const courseDataWithoutEvents = {
        info: {
          title: 'COSC 101: Introduction to Computer Science',
          instructor: 'Dr. Smith',
          term: '2025W1',
        },
        taList: [{ id: 'ta-1', name: 'John Doe' }],
        calendarEvents: null,
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => courseDataWithoutEvents,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('events-count')).toBeInTheDocument();
      });

      expect(screen.getByTestId('events-count')).toHaveTextContent('0');
    });
  });

  describe('API Call Verification', () => {
    it('should make API call with correct parameters', async () => {
      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      expect(global.fetch).toHaveBeenCalledWith(
        `/api/ta-assigning/${mockCourseId}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should make API call only once per course ID change', async () => {
      const { rerender } = render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Rerender with same course ID
      rerender(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Should only call fetch once for the same course ID
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
}); 