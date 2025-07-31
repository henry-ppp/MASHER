import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import { vi, describe, it, expect, beforeEach } from 'vitest';
import { useParams } from 'next/navigation';
import TAAssigningCoursePage from '@/app/ta-assigning/[courseId]/page';

// Mock Next.js navigation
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

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
});

// Mock fetch
global.fetch = vi.fn();

// Mock components
vi.mock('@/components/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('@/components/NotificationsButton', () => ({
  NotificationsButton: () => <div data-testid="notifications-button">Notifications</div>,
}));

vi.mock('@/components/ProfileButton', () => ({
  default: () => <div data-testid="profile-button">Profile</div>,
}));

vi.mock('@/components/scheduler/ta-assigning/Header', () => ({
  default: () => <div data-testid="header">Header</div>,
}));

vi.mock('@/components/ui/sidebar', () => ({
  default: () => <div data-testid="sidebar">Sidebar</div>,
}));

vi.mock('@/components/scheduler/ta-assigning/TAPanel', () => ({
  default: ({ taList, selectedTab, setSelectedTab, selectedTA, setSelectedTA, setViewingTA, courseId }: any) => (
    <div data-testid="ta-panel">
      <div data-testid="ta-list-length">{taList?.length || 0}</div>
      <div data-testid="selected-tab">{selectedTab}</div>
      <div data-testid="course-id">{courseId}</div>
    </div>
  ),
}));

vi.mock('@/components/scheduler/ta-assigning/CourseInfo', () => ({
  default: ({ courseInfo }: any) => (
    <div data-testid="course-info">
      <div data-testid="course-title">{courseInfo?.title}</div>
      <div data-testid="course-instructor">{courseInfo?.instructor}</div>
      <div data-testid="course-term">{courseInfo?.term}</div>
    </div>
  ),
}));

vi.mock('@/components/scheduler/ta-assigning/ScheduleCalendar', () => ({
  default: ({ events }: any) => (
    <div data-testid="schedule-calendar">
      <div data-testid="events-count">{events?.length || 0}</div>
    </div>
  ),
}));

vi.mock('@/components/scheduler/TAApplicationSidebar', () => ({
  default: ({ ta, onClose }: any) => (
    <div data-testid="ta-sidebar">
      <div data-testid="ta-name">{ta?.name}</div>
      <button onClick={onClose} data-testid="close-sidebar">Close</button>
    </div>
  ),
}));

describe('TA Assigning Course Page - Dynamic Routing', () => {
  const mockCourseId = 'test-course-id';
  const mockToken = 'valid-token';

  beforeEach(() => {
    vi.clearAllMocks();
    (useParams as any).mockReturnValue({ courseId: mockCourseId });
    localStorageMock.getItem.mockReturnValue(mockToken);
    sessionStorageMock.getItem.mockReturnValue(null);
  });

  const mockCourseData = {
    info: {
      title: 'COSC 101: Introduction to Computer Science',
      instructor: 'Dr. Smith',
      lectures: 'Monday: 10:00–11:00, Wednesday: 10:00–11:00',
      lab: 'TBD',
      term: '2025W1',
      taAssigned: 2,
      hoursAssigned: 80,
    },
    taList: [
      {
        id: 'ta-1',
        name: 'John Doe',
        email: 'john@ubc.ca',
        phone: '123-456-7890',
        isVerified: true,
        memberDuration: '6 months',
        hoursAssigned: 40,
        status: 'accepted',
        isAssigned: true,
        offeringId: 'offering-1',
      },
    ],
    calendarEvents: [
      {
        id: 'event-1',
        title: 'COSC 101 Lecture',
        start: '2025-01-06T10:00:00Z',
        end: '2025-01-06T11:00:00Z',
      },
    ],
  };

  describe('Basic Rendering', () => {
    it('renders the TA Assigning course page', () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);
      
      // Should show loading initially
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();
    });

    it('should display course not found for invalid course ID', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Course not found' }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Error: Course not found')).toBeInTheDocument();
      });
    });
  });

  describe('Dynamic Routing Tests', () => {
    it('should load and display course data for valid course ID', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      // Check loading state
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();

      // Wait for data to load
      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toHaveTextContent('COSC 101: Introduction to Computer Science');
      });

      // Verify course info is displayed
      expect(screen.getByTestId('course-instructor')).toHaveTextContent('Dr. Smith');
      expect(screen.getByTestId('course-term')).toHaveTextContent('2025W1');

      // Verify TA panel shows correct data
      expect(screen.getByTestId('ta-list-length')).toHaveTextContent('1');
      expect(screen.getByTestId('course-id')).toHaveTextContent(mockCourseId);

      // Verify calendar shows events
      expect(screen.getByTestId('events-count')).toHaveTextContent('1');
    });

    it('should handle URL-encoded course IDs correctly', async () => {
      const encodedCourseId = encodeURIComponent(mockCourseId);
      (useParams as any).mockReturnValue({ courseId: encodedCourseId });
      
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Verify the encoded course ID was used in the API call
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/ta-assigning/${encodedCourseId}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should handle special characters in course IDs', async () => {
      const specialCourseId = 'course-with-special-chars-@#$%';
      (useParams as any).mockReturnValue({ courseId: specialCourseId });
      
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Verify the special course ID was used in the API call
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/ta-assigning/${encodeURIComponent(specialCourseId)}`,
        expect.any(Object)
      );
    });
  });

  describe('Error Handling', () => {
    it('should display error for non-existent course', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Course not found' }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Error: Course not found')).toBeInTheDocument();
      });
    });

    it('should display error for authentication failure', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        json: async () => ({ error: 'Unauthorized' }),
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Error: Unauthorized')).toBeInTheDocument();
      });
    });

    it('should display error when no authentication token is available', async () => {
      localStorageMock.getItem.mockReturnValue(null);
      sessionStorageMock.getItem.mockReturnValue(null);

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Error: Authentication required')).toBeInTheDocument();
      });
    });

    it('should display error for network failures', async () => {
      (global.fetch as any).mockRejectedValueOnce(new Error('Network error'));

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Error: Network error')).toBeInTheDocument();
      });
    });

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
      sessionStorageMock.getItem.mockReturnValue(mockToken);

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Verify the token was retrieved from sessionStorage
      expect(sessionStorageMock.getItem).toHaveBeenCalledWith('token');
    });

    it('should prioritize localStorage token over sessionStorage', async () => {
      const localStorageToken = 'local-storage-token';
      const sessionStorageToken = 'session-storage-token';
      
      localStorageMock.getItem.mockReturnValue(localStorageToken);
      sessionStorageMock.getItem.mockReturnValue(sessionStorageToken);

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByText('Loading course information...')).toBeInTheDocument();
      });

      // Verify localStorage was checked first
      expect(localStorageMock.getItem).toHaveBeenCalledWith('token');
    });
  });

  describe('Component State Management', () => {
    it('should initialize with correct default state', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      // Check initial loading state
      expect(screen.getByText('Loading course information...')).toBeInTheDocument();

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Verify default tab is "TAs"
      expect(screen.getByTestId('selected-tab')).toHaveTextContent('TAs');
    });

    it('should handle empty TA list gracefully', async () => {
      const emptyCourseData = {
        ...mockCourseData,
        taList: [],
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => emptyCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('ta-list-length')).toHaveTextContent('0');
      });
    });

    it('should handle missing calendar events gracefully', async () => {
      const courseDataWithoutEvents = {
        ...mockCourseData,
        calendarEvents: null,
      };

      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => courseDataWithoutEvents,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('events-count')).toHaveTextContent('0');
      });
    });
  });

  describe('API Call Verification', () => {
    it('should make API call with correct parameters', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(global.fetch).toHaveBeenCalledWith(
          `/api/ta-assigning/${encodeURIComponent(mockCourseId)}`,
          expect.objectContaining({
            headers: expect.objectContaining({
              'Authorization': `Bearer ${mockToken}`,
              'Content-Type': 'application/json',
            }),
          })
        );
      });
    });

    it('should make API call only once per course ID change', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: true,
        json: async () => mockCourseData,
      });

      const { rerender } = render(<TAAssigningCoursePage />);

      await waitFor(() => {
        expect(screen.getByTestId('course-title')).toBeInTheDocument();
      });

      // Rerender with same course ID
      rerender(<TAAssigningCoursePage />);

      // Should only call fetch once
      expect(global.fetch).toHaveBeenCalledTimes(1);
    });
  });
}); 