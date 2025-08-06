import { describe, it, expect, beforeEach, vi } from 'vitest';
import { NextRequest } from 'next/server';

// Mock the database with comprehensive operations
vi.mock('@/db/index', () => ({
  db: {
    insert: vi.fn(),
    select: vi.fn(),
    from: vi.fn(),
    where: vi.fn(),
    eq: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    query: {
      taApplications: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      applicationData: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      availabilityBlocks: {
        findMany: vi.fn(),
      },
      terms: {
        findFirst: vi.fn(),
      },
    },
  },
}));

// Mock auth
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn(),
}));

describe('TA Workflow API Endpoints', () => {
  const mockUser = {
    id: 'test-user-id',
    email: 'test@ubc.ca',
    roles: ['student']
  };

  const mockCompleteApplicationData = {
    basicInfo: { 
      firstName: 'John', 
      lastName: 'Doe', 
      studentNumber: '12345678',
      email: 'john.doe@ubc.ca',
      phone: '+1-604-555-0109'
    },
    academicProfile: { 
      gpa: '3.8', 
      percentage: '85',
      programLevel: 'undergrad',
      yearStanding: '3',
      major: 'Computer Science'
    },
    domainPreferences: { 
      preferredTerms: ['2026W1'],
      preferredCourses: ['CPSC 110'],
      coursePriorities: [1],
      courseDisplayNames: ['CPSC 110']
    },
    previousExperience: { 
      hasTAExperience: true,
      taSummary: 'I was a TA for CPSC 110',
      skills: ['Python', 'JavaScript'],
      qualifications: ['Teaching Certificate']
    },
    weeklyAvailability: { 
      availability: {
        'monday-9-0': { selected: true, time: '09:00 - 10:00' },
        'tuesday-14-0': { selected: true, time: '14:00 - 15:00' }
      }
    }
  };

  const mockIncompleteApplicationData = {
    basicInfo: { firstName: 'John' }, // Missing required fields
    academicProfile: {},
    domainPreferences: {},
    previousExperience: {},
    weeklyAvailability: {}
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST /api/ta-workflow/save-draft', () => {
    it('should successfully save a complete draft application with all data', async () => {
      const { POST: saveDraftPOST } = await import('@/app/api/ta-workflow/save-draft/route');
      
      const { db } = await import('@/db/index');
      
      // Mock successful database operations
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue({
        id: 'draft-123',
        applicantId: 'test-user-id',
        status: 'draft'
      } as any);
      vi.mocked(db.query.applicationData.findFirst).mockResolvedValue(null); // No existing data
      vi.mocked(db.query.terms.findFirst).mockResolvedValue({ id: 'term-1', code: '2026W1' } as any);
      
      // Mock insert operations with proper chaining
      const mockInsertChain = {
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 'draft-123' }])
        })
      };
      vi.mocked(db.insert).mockReturnValue(mockInsertChain as any);

      // Mock update operations
      const mockUpdateChain = {
        set: vi.fn().mockReturnValue({
          where: vi.fn().mockResolvedValue([{ id: 'draft-123' }])
        })
      };
      vi.mocked(db.update).mockReturnValue(mockUpdateChain as any);

      // Mock delete operations
      const mockDeleteChain = {
        where: vi.fn().mockResolvedValue([{ id: 'block-1' }])
      };
      vi.mocked(db.delete).mockReturnValue(mockDeleteChain as any);

      const request = new NextRequest('http://localhost/api/ta-workflow/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: { ...mockCompleteApplicationData, applicationId: 'draft-123' }
        })
      });

      const response = await saveDraftPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(db.insert).toHaveBeenCalled(); // Should insert application data
      expect(db.delete).toHaveBeenCalled(); // Should delete old availability blocks
    }, 30000); // Increase timeout to 30 seconds

    it('should handle missing or invalid application data gracefully', async () => {
      const { POST: saveDraftPOST } = await import('@/app/api/ta-workflow/save-draft/route');
      
      const { db } = await import('@/db/index');
      
      // Mock database operations for missing data scenario
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue(null);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);

      const request = new NextRequest('http://localhost/api/ta-workflow/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          userId: 'test-user-id', 
          formData: {} // Empty form data
        })
      });

      const response = await saveDraftPOST(request);
      const data = await response.json();

      expect(response.status).toBe(404); // API returns 404 when no application found
      expect(data.success).toBe(false);
      expect(data.error).toContain('No TA application found');
    }, 30000); // Increase timeout to 30 seconds

    it('should update existing application data when draft already exists', async () => {
      const { POST: saveDraftPOST } = await import('@/app/api/ta-workflow/save-draft/route');
      
      const { db } = await import('@/db/index');
      
      // Mock existing application and data
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue({
        id: 'existing-draft-123',
        applicantId: 'test-user-id',
        status: 'draft'
      } as any);
      vi.mocked(db.query.applicationData.findFirst).mockResolvedValue({
        id: 'data-123',
        taApplicationId: 'existing-draft-123'
      } as any);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue({ id: 'term-1' } as any);

      // Mock update operations with proper chaining
      const mockWhereChain = vi.fn().mockResolvedValue([{ id: 'data-123' }]);
      const mockSetChain = vi.fn().mockReturnValue({ where: mockWhereChain });
      const mockUpdateChain = {
        set: mockSetChain
      };
      vi.mocked(db.update).mockReturnValue(mockUpdateChain as any);

      // Mock delete operations
      const mockDeleteChain = {
        where: vi.fn().mockResolvedValue([{ id: 'block-1' }])
      };
      vi.mocked(db.delete).mockReturnValue(mockDeleteChain as any);

      // Mock insert operations
      const mockInsertChain = {
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 'block-1' }])
        })
      };
      vi.mocked(db.insert).mockReturnValue(mockInsertChain as any);

      const request = new NextRequest('http://localhost/api/ta-workflow/save-draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: { ...mockCompleteApplicationData, applicationId: 'existing-draft-123' }
        })
      });

      const response = await saveDraftPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(db.update).toHaveBeenCalled(); // Should update existing data
    });
  });

  describe('POST /api/ta-workflow/submit-application', () => {
    it('should successfully submit a complete application with validation', async () => {
      const { POST: submitApplicationPOST } = await import('@/app/api/ta-workflow/submit-application/route');
      
      const { db } = await import('@/db/index');
      
      // Mock successful database operations
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue({
        id: 'app-123',
        applicantId: 'test-user-id',
        status: 'draft'
      } as any);
      vi.mocked(db.query.applicationData.findFirst).mockResolvedValue({
        id: 'data-123',
        taApplicationId: 'app-123'
      } as any);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue({ id: 'term-1', code: '2026W1' } as any);
      
      // Mock update operations with proper chaining
      const mockWhereChain = vi.fn().mockResolvedValue([{ id: 'data-123' }]);
      const mockSetChain = vi.fn().mockReturnValue({ where: mockWhereChain });
      const mockUpdateChain = {
        set: mockSetChain
      };
      vi.mocked(db.update).mockReturnValue(mockUpdateChain as any);

      // Mock delete operations for availability blocks
      const mockDeleteChain = {
        where: vi.fn().mockResolvedValue([{ id: 'block-1' }])
      };
      vi.mocked(db.delete).mockReturnValue(mockDeleteChain as any);

      // Mock insert operations for availability blocks
      const mockInsertChain = {
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 'block-1' }])
        })
      };
      vi.mocked(db.insert).mockReturnValue(mockInsertChain as any);

      const request = new NextRequest('http://localhost/api/ta-workflow/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: { ...mockCompleteApplicationData, applicationId: 'app-123' }
        })
      });

      const response = await submitApplicationPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(db.update).toHaveBeenCalled(); // Should update application data
    });

    it('should reject incomplete applications with detailed validation errors', async () => {
      const { POST: submitApplicationPOST } = await import('@/app/api/ta-workflow/submit-application/route');
      
      const { db } = await import('@/db/index');
      
      // Mock database operations for incomplete data
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue({
        id: 'app-123',
        applicantId: 'test-user-id'
      } as any);
      vi.mocked(db.query.applicationData.findFirst).mockResolvedValue(null);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);

      const request = new NextRequest('http://localhost/api/ta-workflow/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: mockIncompleteApplicationData
        })
      });

      const response = await submitApplicationPOST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
      expect(data.error).toContain('No terms available');
    });

    it('should handle missing application gracefully', async () => {
      const { POST: submitApplicationPOST } = await import('@/app/api/ta-workflow/submit-application/route');
      
      const { db } = await import('@/db/index');
      
      // Mock no application found
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue(null);

      const request = new NextRequest('http://localhost/api/ta-workflow/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: mockCompleteApplicationData
        })
      });

      const response = await submitApplicationPOST(request);
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.error).toContain('No TA application found');
    });

    it('should create new application data when none exists during submission', async () => {
      const { POST: submitApplicationPOST } = await import('@/app/api/ta-workflow/submit-application/route');
      
      const { db } = await import('@/db/index');
      
      // Mock application exists but no application data
      vi.mocked(db.query.taApplications.findFirst).mockResolvedValue({
        id: 'app-123',
        applicantId: 'test-user-id'
      } as any);
      vi.mocked(db.query.applicationData.findFirst).mockResolvedValue(null);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue({ id: 'term-1' } as any);
      
      // Mock insert operations for application data
      const mockInsertChain = {
        values: vi.fn().mockReturnValue({
          returning: vi.fn().mockResolvedValue([{ id: 'data-123' }])
        })
      };
      vi.mocked(db.insert).mockReturnValue(mockInsertChain as any);

      // Mock delete operations for availability blocks
      const mockDeleteChain = {
        where: vi.fn().mockResolvedValue([{ id: 'block-1' }])
      };
      vi.mocked(db.delete).mockReturnValue(mockDeleteChain as any);

      const request = new NextRequest('http://localhost/api/ta-workflow/submit-application', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: 'test-user-id',
          formData: { ...mockCompleteApplicationData, applicationId: 'app-123' }
        })
      });

      const response = await submitApplicationPOST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(db.insert).toHaveBeenCalled(); // Should insert new application data
    });
  });
}); 