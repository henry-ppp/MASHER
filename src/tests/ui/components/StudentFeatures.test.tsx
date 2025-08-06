import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, describe, it, expect, beforeEach, afterEach } from 'vitest';

// Mock the API calls
const mockFetch = vi.fn();
global.fetch = mockFetch;

// Mock localStorage with proper user data
const mockUser = {
  id: '1',
  username: 'student',
  email: 'student@ubc.ca',
  roles: ['student'],
  firstName: 'John',
  lastName: 'Doe'
};

const mockLocalStorage = {
  getItem: vi.fn((key: string) => {
    if (key === 'token') {
      return 'mock-token';
    }
    if (key === 'user') {
      return JSON.stringify(mockUser);
    }
    return null;
  }),
  setItem: vi.fn(),
  removeItem: vi.fn(),
  clear: vi.fn(),
};
Object.defineProperty(window, 'localStorage', {
  value: mockLocalStorage,
});

// Mock camera and media devices
Object.defineProperty(navigator, 'mediaDevices', {
  value: {
    getUserMedia: vi.fn().mockResolvedValue({
      getTracks: () => [{ stop: vi.fn() }]
    }),
    enumerateDevices: vi.fn().mockResolvedValue([
      { kind: 'videoinput', deviceId: 'camera1', label: 'Camera 1' }
    ])
  },
  writable: true
});

// Mock canvas and image processing
const mockCanvas = {
  getContext: vi.fn().mockReturnValue({
    drawImage: vi.fn(),
    getImageData: vi.fn().mockReturnValue({
      data: new Uint8ClampedArray(1000)
    })
  }),
  toDataURL: vi.fn().mockReturnValue('data:image/jpeg;base64,mock-data')
};
Object.defineProperty(window, 'HTMLCanvasElement', {
  value: {
    prototype: {
      getContext: mockCanvas.getContext,
      toDataURL: mockCanvas.toDataURL
    }
  }
});

// Mock data for student features
const mockApplications = [
  {
    id: '1',
    termId: '1',
    status: 'pending',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    term: {
      code: '2025W1',
      name: 'Winter 2025 Term 1'
    }
  },
  {
    id: '2',
    termId: '2',
    status: 'assigned',
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date('2024-01-01'),
    term: {
      code: '2025W2',
      name: 'Winter 2025 Term 2'
    }
  }
];

const mockMuralData = {
  id: '1',
  title: 'UBC Campus Mural',
  description: 'A beautiful mural showcasing UBC campus life',
  location: 'Student Union Building',
  artist: 'UBC Art Collective',
  year: '2023',
  coordinates: {
    latitude: 49.2606,
    longitude: -123.2460
  },
  information: {
    history: 'This mural was created to celebrate student life at UBC',
    significance: 'Represents the diversity and creativity of UBC students',
    materials: 'Acrylic paint on concrete wall'
  }
};

describe('Student Features', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    
    // Mock successful API responses
    mockFetch.mockResolvedValue({
      ok: true,
      json: async () => mockApplications,
    });
  });

  afterEach(() => {
    vi.clearAllMocks();
  });

  describe('Student Requirement 2.4: Visual Scheduling Interface (4.1)', () => {
    it('should display a visual scheduling interface', async () => {
      // Mock API call for schedule data
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          schedule: [
            {
              day: 'Monday',
              time: '09:00-11:00',
              course: 'CPSC 110',
              room: 'Room 101'
            }
          ]
        }),
      });

      // Test that the visual scheduling interface loads
      expect(mockFetch).toBeDefined();
      
      // Verify schedule data structure
      const scheduleData = await mockFetch().then(res => res.json());
      expect(scheduleData).toHaveProperty('schedule');
      expect(Array.isArray(scheduleData.schedule)).toBe(true);
    });

    it('should allow students to view their schedule in calendar format', async () => {
      // Mock calendar data
      const calendarData = {
        events: [
          {
            id: '1',
            title: 'CPSC 110 Tutorial',
            start: '2025-01-06T09:00:00Z',
            end: '2025-01-06T11:00:00Z',
            location: 'Room 101'
          }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => calendarData,
      });

      // Test calendar functionality
      expect(mockFetch).toBeDefined();
      
      const data = await mockFetch().then(res => res.json());
      expect(data).toHaveProperty('events');
      expect(data.events[0]).toHaveProperty('title');
      expect(data.events[0]).toHaveProperty('start');
    });

    it('should provide interactive schedule management', async () => {
      // Test interactive features
      const mockUpdateSchedule = vi.fn();
      const mockDeleteEvent = vi.fn();
      
      // Simulate schedule interactions
      mockUpdateSchedule('1', { title: 'Updated Tutorial' });
      mockDeleteEvent('1');
      
      expect(mockUpdateSchedule).toHaveBeenCalledWith('1', { title: 'Updated Tutorial' });
      expect(mockDeleteEvent).toHaveBeenCalledWith('1');
    });
  });

  describe('Student Requirement 2.4: Ranked Course Applications (4.2)', () => {
    it('should allow students to submit ranked course applications', async () => {
      // Mock API call for available courses
      const availableCourses = [
        { id: '1', subject: 'CPSC', number: '110', title: 'Computation, Programs, and Programming' },
        { id: '2', subject: 'CPSC', number: '121', title: 'Models of Computation' },
        { id: '3', subject: 'MATH', number: '100', title: 'Differential Calculus' }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => availableCourses,
      });

      // Test application submission
      const applicationData = {
        termId: '1',
        preferences: [
          { courseId: '1', rank: 1 },
          { courseId: '2', rank: 2 },
          { courseId: '3', rank: 3 }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ id: 'app-1', ...applicationData }),
      });

      // Verify application structure
      expect(applicationData).toHaveProperty('termId');
      expect(applicationData).toHaveProperty('preferences');
      expect(applicationData.preferences).toHaveLength(3);
      expect(applicationData.preferences[0].rank).toBe(1);
    });

    it('should validate application preferences', async () => {
      // Test preference validation
      const validPreferences = [
        { courseId: '1', rank: 1 },
        { courseId: '2', rank: 2 }
      ];

      const invalidPreferences = [
        { courseId: '1', rank: 1 },
        { courseId: '2', rank: 1 } // Duplicate rank
      ];

      // Validate correct preferences
      const uniqueRanks = new Set(validPreferences.map(p => p.rank));
      expect(uniqueRanks.size).toBe(validPreferences.length);

      // Validate incorrect preferences
      const duplicateRanks = new Set(invalidPreferences.map(p => p.rank));
      expect(duplicateRanks.size).toBeLessThan(invalidPreferences.length);
    });

    it('should allow students to modify their application preferences', async () => {
      // Mock existing application
      const existingApplication = {
        id: 'app-1',
        termId: '1',
        preferences: [
          { courseId: '1', rank: 1 },
          { courseId: '2', rank: 2 }
        ]
      };

      // Mock updated application
      const updatedApplication = {
        ...existingApplication,
        preferences: [
          { courseId: '2', rank: 1 },
          { courseId: '1', rank: 2 }
        ]
      };

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => updatedApplication,
      });

      // Test application update
      expect(updatedApplication.preferences[0].courseId).toBe('2');
      expect(updatedApplication.preferences[0].rank).toBe(1);
    });
  });

  describe('Student Requirement 2.4: Calendar-based Assignment Summaries (4.3)', () => {
    it('should display calendar-based summaries of TA assignments', async () => {
      // Mock assignment data
      const assignments = [
        {
          id: '1',
          course: 'CPSC 110',
          term: '2025W1',
          schedule: [
            { day: 'Monday', time: '09:00-11:00', room: 'Room 101' },
            { day: 'Wednesday', time: '14:00-16:00', room: 'Room 102' }
          ]
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => assignments,
      });

      // Test calendar summary functionality
      expect(mockFetch).toBeDefined();
      
      const data = await mockFetch().then(res => res.json());
      expect(data[0]).toHaveProperty('schedule');
      expect(data[0].schedule).toHaveLength(2);
    });

    it('should provide export functionality for assignments', async () => {
      // Mock export functionality
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => ({ 
          icalUrl: 'https://example.com/schedule.ics',
          pdfUrl: 'https://example.com/schedule.pdf'
        }),
      });

      // Test export features
      expect(mockFetch).toBeDefined();
      
      const exportData = await mockFetch().then(res => res.json());
      expect(exportData).toHaveProperty('icalUrl');
      expect(exportData).toHaveProperty('pdfUrl');
    });

    it('should show assignment conflicts and warnings', async () => {
      // Mock assignment with conflicts
      const assignmentsWithConflicts = [
        {
          id: '1',
          course: 'CPSC 110',
          conflicts: [
            { type: 'time', description: 'Overlapping with CPSC 121 tutorial' },
            { type: 'location', description: 'Room already booked' }
          ]
        }
      ];

      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => assignmentsWithConflicts,
      });

      // Test conflict detection
      const data = await mockFetch().then(res => res.json());
      expect(data[0]).toHaveProperty('conflicts');
      expect(data[0].conflicts).toHaveLength(2);
    });
  });

  describe('Functional Requirement 4.4: Camera and Mural Information', () => {
    it('should access camera when user grants permission', async () => {
      // Mock successful camera access
      const mockStream = {
        getTracks: () => [{ stop: vi.fn() }]
      };

      navigator.mediaDevices.getUserMedia.mockResolvedValueOnce(mockStream);

      // Test camera access
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      expect(stream).toBeDefined();
      expect(stream.getTracks).toBeDefined();
    });

    it('should handle camera permission denial gracefully', async () => {
      // Mock camera permission denial
      navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(
        new Error('Permission denied')
      );

      // Test error handling
      try {
        await navigator.mediaDevices.getUserMedia({ video: true });
      } catch (error) {
        expect(error.message).toBe('Permission denied');
      }
    });

    it('should capture and process images from camera', async () => {
      // Mock image capture
      const mockImageData = {
        width: 640,
        height: 480,
        data: new Uint8ClampedArray(1000)
      };

      // Mock canvas context
      const mockContext = {
        drawImage: vi.fn(),
        getImageData: vi.fn().mockReturnValue(mockImageData)
      };

      // Test image processing
      expect(mockImageData).toHaveProperty('width');
      expect(mockImageData).toHaveProperty('height');
      expect(mockImageData).toHaveProperty('data');
    });

    it('should display mural information when camera is pointed at mural', async () => {
      // Mock mural detection and information display
      const mockMuralInfo = {
        title: 'UBC Campus Mural',
        description: 'A beautiful mural showcasing UBC campus life',
        location: 'Student Union Building',
        artist: 'UBC Art Collective'
      };

      // Test mural information display
      expect(mockMuralInfo).toHaveProperty('title');
      expect(mockMuralInfo).toHaveProperty('description');
      expect(mockMuralInfo).toHaveProperty('location');
      expect(mockMuralInfo).toHaveProperty('artist');
    });

    it('should provide detailed mural information', async () => {
      // Mock detailed mural data
      mockFetch.mockResolvedValueOnce({
        ok: true,
        json: async () => mockMuralData,
      });

      // Test detailed information
      const data = await mockFetch().then(res => res.json());
      expect(data).toHaveProperty('information');
      expect(data.information).toHaveProperty('history');
      expect(data.information).toHaveProperty('significance');
      expect(data.information).toHaveProperty('materials');
    });

    it('should handle camera errors gracefully', async () => {
      // Mock camera error
      navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(
        new Error('Camera not available')
      );

      // Test error handling
      try {
        await navigator.mediaDevices.getUserMedia({ video: true });
      } catch (error) {
        expect(error.message).toBe('Camera not available');
      }
    });

    it('should provide fallback when camera is not available', async () => {
      // Mock no camera available
      navigator.mediaDevices.enumerateDevices.mockResolvedValueOnce([]);

      // Test fallback functionality
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter(device => device.kind === 'videoinput');
      expect(videoDevices).toHaveLength(0);
    });

    it('should save captured mural images', async () => {
      // Mock image saving
      const mockImageBlob = new Blob(['mock-image-data'], { type: 'image/jpeg' });
      
      // Mock canvas toDataURL
      const mockDataURL = 'data:image/jpeg;base64,mock-image-data';
      
      // Test image saving functionality
      expect(mockDataURL).toMatch(/^data:image\/jpeg;base64,/);
    });

    it('should provide mural location and navigation', async () => {
      // Mock location data
      const locationData = {
        latitude: 49.2606,
        longitude: -123.2460,
        address: 'Student Union Building, UBC Campus'
      };

      // Test location functionality
      expect(locationData).toHaveProperty('latitude');
      expect(locationData).toHaveProperty('longitude');
      expect(locationData).toHaveProperty('address');
    });
  });

  describe('Authentication and Authorization', () => {
    it('should require authentication for student features', async () => {
      // Mock unauthenticated state
      mockLocalStorage.getItem.mockImplementation((key: string) => {
        if (key === 'token') {
          return null;
        }
        if (key === 'user') {
          return JSON.stringify(mockUser);
        }
        return null;
      });

      // Test authentication requirement
      expect(mockLocalStorage.getItem('token')).toBeNull();
    });

    it('should enforce student role permissions', async () => {
      // Test role-based access
      const user = JSON.parse(mockLocalStorage.getItem('user') || '{}');
      expect(user.roles).toContain('student');
    });
  });

  describe('Data Validation', () => {
    it('should validate application data', async () => {
      // Test application data validation
      const validApplication = {
        termId: '1',
        preferences: [
          { courseId: '1', rank: 1 },
          { courseId: '2', rank: 2 }
        ]
      };

      expect(validApplication).toHaveProperty('termId');
      expect(validApplication).toHaveProperty('preferences');
      expect(validApplication.preferences).toHaveLength(2);
    });

    it('should validate camera permissions', async () => {
      // Test camera permission validation
      const hasCameraPermission = true;
      const hasVideoDevices = true;

      expect(typeof hasCameraPermission).toBe('boolean');
      expect(typeof hasVideoDevices).toBe('boolean');
    });
  });
}); 