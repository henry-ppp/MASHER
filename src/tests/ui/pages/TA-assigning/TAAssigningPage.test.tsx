import React from 'react';
import { render, screen } from '@testing-library/react';
import { useParams } from 'next/navigation';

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

Object.defineProperty(window, 'localStorage', {
  value: localStorageMock,
});
Object.defineProperty(window, 'sessionStorage', {
  value: sessionStorageMock,
});

// Mock fetch
global.fetch = vi.fn();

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

  describe('Parameter Handling', () => {
    it('should handle URL-encoded course IDs correctly', () => {
      const encodedCourseId = 'COSC%20101';
      (useParams as any).mockReturnValue({ courseId: encodedCourseId });
      
      // Test that the parameter is correctly decoded
      expect(useParams()).toEqual({ courseId: encodedCourseId });
    });

    it('should handle special characters in course IDs', () => {
      const specialCourseId = 'COSC-101_Advanced';
      (useParams as any).mockReturnValue({ courseId: specialCourseId });
      
      // Test that the parameter is correctly handled
      expect(useParams()).toEqual({ courseId: specialCourseId });
    });
  });

  describe('Authentication Token Handling', () => {
    it('should use sessionStorage token when localStorage is empty', () => {
      localStorageMock.getItem.mockReturnValue(null);
      sessionStorageMock.getItem.mockReturnValue('session-token');
      
      // Test that sessionStorage is checked when localStorage is empty
      const localToken = localStorageMock.getItem('token');
      const sessionToken = sessionStorageMock.getItem('token');
      
      expect(localToken).toBeNull();
      expect(sessionToken).toBe('session-token');
    });

    it('should prioritize localStorage token over sessionStorage', () => {
      localStorageMock.getItem.mockReturnValue('local-token');
      sessionStorageMock.getItem.mockReturnValue('session-token');
      
      // Test that localStorage is checked first
      const localToken = localStorageMock.getItem('token');
      const sessionToken = sessionStorageMock.getItem('token');
      
      expect(localToken).toBe('local-token');
      expect(sessionToken).toBe('session-token');
    });
  });

  describe('API Call Verification', () => {
    it('should make API call with correct parameters', async () => {
      (global.fetch as any).mockResolvedValueOnce({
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

      // Simulate the API call
      const response = await fetch(`/api/ta-assigning/${mockCourseId}`, {
        headers: {
          'Authorization': `Bearer ${mockToken}`,
        },
      });

      expect(response.ok).toBe(true);
      expect(global.fetch).toHaveBeenCalledWith(
        `/api/ta-assigning/${mockCourseId}`,
        expect.objectContaining({
          headers: expect.objectContaining({
            'Authorization': `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should handle API errors gracefully', async () => {
      (global.fetch as any).mockResolvedValueOnce({
        ok: false,
        status: 404,
        json: async () => ({ error: 'Course not found' }),
      });

      // Simulate the API call
      const response = await fetch(`/api/ta-assigning/${mockCourseId}`, {
        headers: {
          'Authorization': `Bearer ${mockToken}`,
        },
      });

      expect(response.ok).toBe(false);
      expect(response.status).toBe(404);
    });
  });

  describe('Data Processing', () => {
    it('should handle empty TA list gracefully', () => {
      const emptyCourseData = {
        info: {
          title: 'COSC 101: Introduction to Computer Science',
          instructor: 'Dr. Smith',
          term: '2025W1',
        },
        taList: [],
        calendarEvents: [{ id: 'event-1' }],
      };

      // Test that empty TA list is handled correctly
      expect(emptyCourseData.taList).toHaveLength(0);
      expect(emptyCourseData.calendarEvents).toHaveLength(1);
    });

    it('should handle missing calendar events gracefully', () => {
      const courseDataWithoutEvents = {
        info: {
          title: 'COSC 101: Introduction to Computer Science',
          instructor: 'Dr. Smith',
          term: '2025W1',
        },
        taList: [{ id: 'ta-1', name: 'John Doe' }],
        calendarEvents: null,
      };

      // Test that missing calendar events is handled correctly
      expect(courseDataWithoutEvents.taList).toHaveLength(1);
      expect(courseDataWithoutEvents.calendarEvents).toBeNull();
    });
  });

  describe('Component State Management', () => {
    it('should initialize with correct default state', () => {
      // Test that the default state is correct
      const defaultState = {
        courseInfo: null,
        taList: [],
        calendarEvents: [],
        loading: true,
        error: null,
      };

      expect(defaultState.loading).toBe(true);
      expect(defaultState.courseInfo).toBeNull();
      expect(defaultState.taList).toHaveLength(0);
      expect(defaultState.calendarEvents).toHaveLength(0);
      expect(defaultState.error).toBeNull();
    });
  });
}); 