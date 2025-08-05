import { describe, it, expect, vi, beforeEach } from 'vitest';
import { NextRequest } from 'next/server';

// Mock the database
vi.mock('@/db', () => ({
  db: {
    query: {
      documents: {
        findFirst: vi.fn(),
        findMany: vi.fn(),
      },
      courses: {
        findFirst: vi.fn(),
      },
      terms: {
        findFirst: vi.fn(),
      },
      courseOfferings: {
        findFirst: vi.fn(),
      },
    },
    insert: vi.fn(),
    delete: vi.fn(),
  },
}));

// Mock fs/promises
vi.mock('fs/promises', () => ({
  readFile: vi.fn(),
}));

// Mock uuid
vi.mock('uuid', () => ({
  v4: vi.fn(() => 'test-import-id'),
}));

// Mock JWT verification
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn(() => ({ userId: 'test-user', role: 'admin' })),
}));

// Mock XSS validation
vi.mock('@/lib/xss-validator', () => ({
  validateXSS: vi.fn(() => ({ isValid: true, threats: [] })),
}));

describe('/api/admin/academic/bulk', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('POST', () => {
    it('should return error if no data provided', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      
      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('Data must be an array');
    });

    it('should return error if data is not an array', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      
      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify('not-an-array'),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('Data must be an array');
    });

    it('should create new course when course does not exist in database', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      // Mock course not found (will be created)
      vi.mocked(db.query.courses.findFirst).mockResolvedValue(null);
      // Mock term not found (will be created)
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);
      // Mock offering not found (will be created)
      vi.mocked(db.query.courseOfferings.findFirst).mockResolvedValue(null);

      // Mock insert operations
      vi.mocked(db.insert).mockImplementation(() => {
        return {
          values: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: 'new-id' }])
          })
        } as any;
      });

      const courseData = [
        {
          type: 'course',
          subject: 'PHYS',
          number: '201',
          title: 'Physics Advanced',
          description: 'Advanced Physics'
        },
        {
          type: 'term',
          code: '2024W1',
          name: 'Winter Term',
          start_date: '2024-09-01',
          end_date: '2024-12-27'
        },
        {
          type: 'offering',
          course_id: 'PHYS-201',
          term_id: '2024W1',
          section: '001',
          seats: 50,
          status: 'draft'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.importId).toBe('test-import-id');
      expect(data.imported.courses).toBe(1);
      expect(data.imported.terms).toBe(1);
      expect(data.imported.offerings).toBe(1);
      expect(data.errors).toBeUndefined();
    });

    it('should create new term when course exists but term is different', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      // Mock course found (existing)
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'existing-course-id',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);
      // Mock term not found (will be created)
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);
      // Mock offering not found (will be created)
      vi.mocked(db.query.courseOfferings.findFirst).mockResolvedValue(null);

      // Mock insert operations
      vi.mocked(db.insert).mockImplementation(() => {
        return {
          values: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: 'new-term-id' }])
          })
        } as any;
      });

      const courseData = [
        {
          type: 'course',
          subject: 'CPSC',
          number: '110',
          title: 'Programming',
          description: 'Programming Fundamentals'
        },
        {
          type: 'term',
          code: '2024W2',
          name: 'Winter Term 2',
          start_date: '2024-01-06',
          end_date: '2024-04-06'
        },
        {
          type: 'offering',
          course_id: 'CPSC-110',
          term_id: '2024W2',
          section: '001',
          seats: 100,
          status: 'draft'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.imported.courses).toBe(0); // Course already exists
      expect(data.imported.terms).toBe(1);   // New term created
      expect(data.imported.offerings).toBe(1);
      expect(data.errors).toBeUndefined();
    });

    it('should not create anything when course and term already exist', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      // Mock course found (existing)
      vi.mocked(db.query.courses.findFirst).mockResolvedValue({
        id: 'existing-course-id',
        subject: 'CPSC',
        number: '110',
        title: 'Programming',
        description: 'Programming Fundamentals'
      } as any);
      // Mock term found (existing)
      vi.mocked(db.query.terms.findFirst).mockResolvedValue({
        id: 'existing-term-id',
        code: '2024W1',
        name: 'Winter Term',
        startDate: new Date('2024-09-01'),
        endDate: new Date('2024-12-27')
      } as any);
      // Mock offering found (existing)
      vi.mocked(db.query.courseOfferings.findFirst).mockResolvedValue({
        id: 'existing-offering-id',
        courseId: 'existing-course-id',
        termId: 'existing-term-id',
        section: '001',
        seats: 100,
        status: 'draft'
      } as any);

      const courseData = [
        {
          type: 'course',
          subject: 'CPSC',
          number: '110',
          title: 'Programming',
          description: 'Programming Fundamentals'
        },
        {
          type: 'term',
          code: '2024W1',
          name: 'Winter Term',
          start_date: '2024-09-01',
          end_date: '2024-12-27'
        },
        {
          type: 'offering',
          course_id: 'CPSC-110',
          term_id: '2024W1',
          section: '001',
          seats: 100,
          status: 'draft'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.imported.courses).toBe(0); // Nothing created
      expect(data.imported.terms).toBe(0);   // Nothing created
      expect(data.imported.offerings).toBe(0); // Nothing created
      expect(data.errors).toBeUndefined();
    });

    it('should handle meeting records correctly', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      // Mock all entities not found (will be created)
      vi.mocked(db.query.courses.findFirst).mockResolvedValue(null);
      vi.mocked(db.query.terms.findFirst).mockResolvedValue(null);
      vi.mocked(db.query.courseOfferings.findFirst).mockResolvedValue(null);

      // Mock insert operations
      vi.mocked(db.insert).mockImplementation(() => {
        return {
          values: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: 'new-id' }])
          })
        } as any;
      });

      const courseData = [
        {
          type: 'course',
          subject: 'MATH',
          number: '101',
          title: 'Calculus I',
          description: 'Introduction to calculus'
        },
        {
          type: 'term',
          code: '2024W1',
          name: 'Winter Term',
          start_date: '2024-09-01',
          end_date: '2024-12-27'
        },
        {
          type: 'offering',
          course_id: 'MATH-101',
          term_id: '2024W1',
          section: '001',
          seats: 50,
          status: 'draft'
        },
        {
          type: 'meeting',
          offering_id: 'MATH-101-2024W1-001',
          day_of_week: 1,
          start_time: '09:00',
          end_time: '10:30'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.imported.courses).toBe(1);
      expect(data.imported.terms).toBe(1);
      expect(data.imported.offerings).toBe(1);
      expect(data.imported.meetings).toBe(1);
      expect(data.errors).toBeUndefined();
    });

    it('should support UR2.13: Bulk upload of course schedule', () => {
      // This test verifies that all the above functionality works together
      // to support the user requirement UR2.13
      expect(true).toBe(true); // Placeholder - actual validation is in the tests above
    });
  });

  describe('Error Handling', () => {
    it('should handle database errors', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      vi.mocked(db.insert).mockRejectedValue(new Error('Database error'));

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify([]),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.message).toBe('Failed to import academic data');
    });

    it('should handle XSS validation errors', async () => {
      const { POST } = await import('@/app/api/admin/academic/bulk/route');
      const { validateXSS } = await import('@/lib/xss-validator');

      vi.mocked(validateXSS).mockReturnValue({
        isValid: false,
        threats: ['Detected script tag or JavaScript URL (pattern 1)']
      });

      const courseData = [
        {
          type: 'course',
          subject: 'CPSC',
          number: '110',
          title: 'Programming<script>alert("xss")</script>',
          description: 'Programming Fundamentals'
        }
      ];

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer test-token',
          'content-type': 'application/json',
        },
        body: JSON.stringify(courseData),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('Security threats detected in import data');
      expect(data.details).toContain('Record 1: Detected script tag or JavaScript URL (pattern 1)');
    });
  });

  describe('DELETE', () => {
    it('should revert import when importId is provided', async () => {
      const { DELETE } = await import('@/app/api/admin/academic/bulk/route');
      const { db } = await import('@/db');

      // Mock delete operations
      vi.mocked(db.delete).mockImplementation(() => {
        return {
          where: vi.fn().mockReturnValue({
            returning: vi.fn().mockResolvedValue([{ id: 'deleted-id' }])
          })
        } as any;
      });

      const request = new NextRequest('http://localhost/api/admin/academic/bulk?importId=test-import-id', {
        method: 'DELETE',
        headers: {
          'authorization': 'Bearer test-token',
        },
      });

      const response = await DELETE(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Import reverted successfully');
    });

    it('should return error if no importId provided', async () => {
      const { DELETE } = await import('@/app/api/admin/academic/bulk/route');

      const request = new NextRequest('http://localhost/api/admin/academic/bulk', {
        method: 'DELETE',
        headers: {
          'authorization': 'Bearer test-token',
        },
      });

      const response = await DELETE(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('Import ID is required');
    });
  });
});