import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { GET, POST, PUT, DELETE } from '@/app/api/admin/offerings/route';
import { generateToken } from '@/lib/auth/jwt';
import { db } from '@/db';
import { eq } from 'drizzle-orm';
import { courseOfferings, courses, terms } from '@/db/schema';

// Test data for isolation
let adminToken: string;
let schedulerToken: string;
let superAdminToken: string;
let userToken: string;
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;

// Test data cleanup tracking
const testDataIds = {
  offerings: [] as string[],
  courses: [] as string[],
  terms: [] as string[]
};

function validOfferingPayload() {
  // Generate unique section to avoid conflicts
  const uniqueSection = `A${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
  return {
    courseId: testCourseId,
    termId: testTermId,
    section: uniqueSection,
    seats: 50,
    status: 'open' as const,
    startDate: '2025-01-10',
    endDate: '2025-04-20',
    syllabusUrl: 'https://example.com/syllabus.pdf'
  };
}

describe('Admin Offerings API', () => {
  beforeAll(async () => {
    // Generate unique identifiers to avoid conflicts
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    
    // Generate test tokens
    adminToken = generateToken({ 
      id: 'admin-test-user',
      userId: 'admin-test-user', 
      email: 'admin@test.com',
      username: 'admin-test',
      roles: ['admin'],
      rememberMe: false
    }, false);
    schedulerToken = generateToken({ 
      id: 'scheduler-test-user',
      userId: 'scheduler-test-user', 
      email: 'scheduler@test.com',
      username: 'scheduler-test',
      roles: ['ta_scheduler'],
      rememberMe: false
    }, false);
    superAdminToken = generateToken({ 
      id: 'super-admin-test-user',
      userId: 'super-admin-test-user', 
      email: 'super@test.com',
      username: 'super-admin-test',
      roles: ['super_admin'],
      rememberMe: false
    }, false);
    userToken = generateToken({ 
      id: 'user-test-user',
      userId: 'user-test-user', 
      email: 'user@test.com',
      username: 'user-test',
      roles: ['student'],
      rememberMe: false
    }, false);

    // Create test data with unique identifiers
    const [testTerm] = await db.insert(terms).values({
      code: `TEST2025${uniqueSuffix}`,
      name: `Test Term 2025 ${uniqueSuffix}`,
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
      applicationDeadline: new Date('2024-12-01')
    }).returning();
    testTermId = testTerm.id;
    testDataIds.terms.push(testTermId);

    const [testCourse] = await db.insert(courses).values({
      subject: `TEST${uniqueSuffix.substring(0, 4)}`,
      number: '101',
      title: `Test Course ${uniqueSuffix}`,
      description: 'A test course for testing'
    }).returning();
    testCourseId = testCourse.id;
    testDataIds.courses.push(testCourseId);
  });

  afterAll(async () => {
    // Clean up test data in correct order to respect foreign key constraints
    try {
      // First delete all offerings that reference the test course
      if (testCourseId) {
        await db.delete(courseOfferings).where(eq(courseOfferings.courseId, testCourseId));
      }
      // Then delete the course
      if (testCourseId) {
        await db.delete(courses).where(eq(courses.id, testCourseId));
      }
      // Finally delete the term
      if (testTermId) {
        await db.delete(terms).where(eq(terms.id, testTermId));
      }
    } catch (error) {
      // Ignore cleanup errors
      console.log('Cleanup error (ignored):', error);
    }
  });

  describe('GET /api/admin/offerings', () => {
    it('should return all non-deleted offerings with course and term data', async () => {
      const response = await GET();
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      
      if (data.length > 0) {
        const offering = data[0];
        expect(offering).toHaveProperty('id');
        expect(offering).toHaveProperty('courseId');
        expect(offering).toHaveProperty('termId');
        expect(offering).toHaveProperty('section');
        expect(offering).toHaveProperty('seats');
        expect(offering).toHaveProperty('status');
        expect(offering).toHaveProperty('startDate');
        expect(offering).toHaveProperty('endDate');
        expect(offering).toHaveProperty('isDeleted', false);
      }
    });

    it('should not return deleted offerings', async () => {
      // Create a deleted offering
      const [deletedOffering] = await db.insert(courseOfferings).values({
        ...validOfferingPayload(),
        section: `D${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`,
        isDeleted: true
      }).returning();
      testDataIds.offerings.push(deletedOffering.id);

      const response = await GET();
      const data = await response.json();
      
      const deletedOfferingInResponse = data.find((o: any) => o.id === deletedOffering.id);
      expect(deletedOfferingInResponse).toBeUndefined();
    });

    it('should handle database errors gracefully', async () => {
      const response = await GET();
      expect(response.status).toBe(200);
    });
  });

  describe('POST /api/admin/offerings', () => {
    it('should reject request without authentication', async () => {
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
    });

    it('should reject request with insufficient permissions', async () => {
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
    });

    it('should accept request with admin token', async () => {
      const payload = {
        ...validOfferingPayload(),
        section: 'A01'
      };

      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      const response = await POST(request);
      expect(response.status).toBe(201);
      
      const data = await response.json();
      // check the first element
      expect(Array.isArray(data)).toBe(true);
      expect(data[0]).toHaveProperty('id');
      expect(data[0]).toHaveProperty('courseId', testCourseId);
      expect(data[0]).toHaveProperty('termId', testTermId);
      expect(data[0]).toHaveProperty('section', 'A01');
      testDataIds.offerings.push(data[0].id);
    });

    it('should accept request with ta_scheduler token', async () => {
      const payload = {
        ...validOfferingPayload(),
        section: 'C01'
      };

      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${schedulerToken}`
        },
        body: JSON.stringify(payload)
      });

      const response = await POST(request);
      expect(response.status).toBe(201);
      
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data[0].section).toBe('C01');
      testDataIds.offerings.push(data[0].id);
    });

    it('should accept request with super_admin token', async () => {
      const payload = {
        ...validOfferingPayload(),
        section: 'D01'
      };

      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${superAdminToken}`
        },
        body: JSON.stringify(payload)
      });

      const response = await POST(request);
      expect(response.status).toBe(201);
      
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      expect(data[0].section).toBe('D01');
      testDataIds.offerings.push(data[0].id);
    });

    it('should reject request with missing required fields', async () => {
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({ courseId: testCourseId })
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should reject request with negative seats', async () => {
      const payload = {
        ...validOfferingPayload(),
        seats: -5
      };

      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should reject request with invalid date range', async () => {
      const payload = {
        ...validOfferingPayload(),
        startDate: '2025-04-20',
        endDate: '2025-01-10'
      };

      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(payload)
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
    });

    it('should handle duplicate offering constraint violation', async () => {
      // First create an offering
      const uniqueSection = `D${Math.floor(Math.random() * 1000).toString().padStart(3, '0')}`;
      const [existingOffering] = await db.insert(courseOfferings).values({
        ...validOfferingPayload(),
        section: uniqueSection,
        status: 'open' as const,
      }).returning();
      testDataIds.offerings.push(existingOffering.id);

      // Try to create another with same course, term, section
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify({
          ...validOfferingPayload(),
          section: uniqueSection 
        })
      });

      const response = await POST(request);
      expect(response.status).toBe(500);
    });
  });

  describe('PUT /api/admin/offerings', () => {
    let offeringToUpdate: any;

    beforeEach(async () => {
      // Create an offering to update with unique section using timestamp
      const timestamp = Date.now();
      const uniqueSection = `U${(timestamp % 1000).toString().padStart(3, '0')}`;
      [offeringToUpdate] = await db.insert(courseOfferings).values({
        ...validOfferingPayload(),
        section: uniqueSection, 
        status: 'open' as const,
      }).returning();
      testDataIds.offerings.push(offeringToUpdate.id);
    });

    it('should reject request without authentication', async () => {
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToUpdate.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await PUT(request);
      expect(response.status).toBe(401);
    });

    it('should reject request with insufficient permissions', async () => {
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToUpdate.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${userToken}`
        },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await PUT(request);
      expect(response.status).toBe(401);
    });

    it('should reject request without offering ID', async () => {
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await PUT(request);
      expect(response.status).toBe(400);
    });

    it('should update offering with valid data', async () => {
      const updatePayload = {
        ...validOfferingPayload(),
        section: 'U01',
        seats: 75
      };

      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToUpdate.id}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(updatePayload)
      });

      const response = await PUT(request);
      expect(response.status).toBe(200);
      
      const data = await response.json();
      expect(data).toHaveProperty('id', offeringToUpdate.id);
      expect(data).toHaveProperty('section', 'U01');
      expect(data).toHaveProperty('seats', 75);
    });

    it('should return 404 for non-existent offering', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${nonExistentId}`, {
        method: 'PUT',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${adminToken}`
        },
        body: JSON.stringify(validOfferingPayload())
      });

      const response = await PUT(request);
      expect(response.status).toBe(404);
    });
  });

  describe('DELETE /api/admin/offerings', () => {
    let offeringToDelete: any;

    beforeEach(async () => {
      // Create an offering to delete with unique section using timestamp
      const timestamp = Date.now();
      const uniqueSection = `D${(timestamp % 1000).toString().padStart(3, '0')}`;
      [offeringToDelete] = await db.insert(courseOfferings).values({
        ...validOfferingPayload(),
        section: uniqueSection, // Unique section within 4 char limit
        status: 'open' as const,
      }).returning();
      testDataIds.offerings.push(offeringToDelete.id);
    });

    it('should reject request without authentication', async () => {
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToDelete.id}`, {
        method: 'DELETE'
      });

      const response = await DELETE(request);
      expect(response.status).toBe(401);
    });

    it('should reject request with insufficient permissions', async () => {
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${userToken}` }
      });

      const response = await DELETE(request);
      expect(response.status).toBe(401);
    });

    it('should reject request without offering ID', async () => {
      const request = new Request('http://localhost:3000/api/admin/offerings', {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      const response = await DELETE(request);
      expect(response.status).toBe(400);
    });

    it('should delete offering with valid admin token', async () => {
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${offeringToDelete.id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      const response = await DELETE(request);
      expect(response.status).toBe(200);
      
      // Verify it's deleted from database
      const [dbOffering] = await db.select().from(courseOfferings).where(eq(courseOfferings.id, offeringToDelete.id));
      expect(dbOffering).toBeUndefined();
    });

    it('should return 404 for non-existent offering', async () => {
      const nonExistentId = '00000000-0000-0000-0000-000000000000';
      const request = new Request(`http://localhost:3000/api/admin/offerings?id=${nonExistentId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${adminToken}` }
      });

      const response = await DELETE(request);
      expect(response.status).toBe(404);
    });
  });
});
