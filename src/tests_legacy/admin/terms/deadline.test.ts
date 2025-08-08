import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { GET, PUT } from '@/app/api/admin/terms/[id]/deadline/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let superAdminToken: string;
let schedulerToken: string;
let userToken: string;
let adminUserId: string;
let testTermId: string;

// Test data cleanup tracking
const testDataIds = {
  terms: [] as string[],
  users: [] as string[],
  roles: [] as string[]
};

// Helper function to generate unique test data
const generateUniqueTestData = (prefix: string) => {
  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return {
    email: `${prefix}.${uniqueSuffix}@ubc.ca`,
    username: `${prefix}${uniqueSuffix}`,
    firstName: `${prefix}First`,
    lastName: `${prefix}Last`
  };
};

// Helper function to clean up test data
const cleanupTestData = async () => {
  try {
    // Clean up terms
    for (const termId of testDataIds.terms) {
      await db.delete(terms).where(eq(terms.id, termId));
    }
    // Clean up roles first (respecting foreign keys)
    for (const userId of testDataIds.users) {
      await db.delete(roles).where(eq(roles.userId, userId));
    }
    // Clean up users
    for (const userId of testDataIds.users) {
      await db.delete(users).where(eq(users.id, userId));
    }
    testDataIds.terms = [];
    testDataIds.users = [];
    testDataIds.roles = [];
  } catch (error) {
    // Ignore cleanup errors
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (
  method: 'GET' | 'PUT',
  body?: any,
  token: string = adminToken,
  termId: string = testTermId
) => {
  const url = `http://localhost:3000/api/admin/terms/${termId}/deadline`;
  
  return new NextRequest(url, {
    method,
    headers: {
      'authorization': `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
};

describe('Admin Terms Deadline API', () => {
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create test admin user for authentication with unique data
    const adminData = generateUniqueTestData('admin');
    const [adminUser] = await db.insert(users).values({
      ubcEmail: adminData.email,
      username: adminData.username,
      legalFirst: adminData.firstName,
      legalLast: adminData.lastName,
      passwordHash: 'hash',
      isVerified: true,
    }).returning();

    adminUserId = adminUser.id;
    testDataIds.users.push(adminUserId);

    // Create admin role for the test user
    await db.insert(roles).values({
      userId: adminUser.id,
      role: 'admin',
      assignedBy: adminUser.id,
    });

    // Generate test tokens
    adminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['admin'] 
    });
    superAdminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['super_admin'] 
    });
    schedulerToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['ta_scheduler'] 
    });
    userToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['student'] 
    });

    // Create test term
    const [testTerm] = await db.insert(terms).values({
      code: `TEST${Math.random().toString(36).substring(2, 8)}`,
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
      applicationDeadline: new Date('2024-12-01'),
    }).returning();
    testTermId = testTerm.id;
    testDataIds.terms.push(testTermId);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/terms/[id]/deadline', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('GET', undefined, '');
        const response = await GET(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('GET', undefined, userToken);
        const response = await GET(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Access denied. Admin role required.');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        const request = createMockRequest('GET', undefined, token);
        const response = await GET(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
      });
    });

    describe('Business Logic', () => {
      it('should successfully fetch term deadline', async () => {
        const request = createMockRequest('GET', undefined, adminToken);
        const response = await GET(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.success).toBe(true);
        expect(data.term).toBeDefined();
        expect(data.term.id).toBe(testTermId);
        expect(data.term.applicationDeadline).toBeDefined();
        expect(typeof data.term.applicationDeadline).toBe('string');
      });

      it('should return 404 for non-existent term', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('GET', undefined, adminToken, nonExistentId);
        const response = await GET(request, { params: { id: nonExistentId } });
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('Term not found');
      });

      it('should handle terms with null application deadline', async () => {
        // Create a term with null application deadline
        const [termWithNullDeadline] = await db.insert(terms).values({
          code: `NULLDEAD${Math.random().toString(36).substring(2, 8)}`,
          name: 'Term with Null Deadline',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-04-30'),
          applicationDeadline: null,
        }).returning();
        testDataIds.terms.push(termWithNullDeadline.id);

        const request = createMockRequest('GET', undefined, adminToken, termWithNullDeadline.id);
        const response = await GET(request, { params: { id: termWithNullDeadline.id } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.success).toBe(true);
        expect(data.term.applicationDeadline).toBeNull();
      });
    });
  });

  describe('PUT /api/admin/terms/[id]/deadline', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('PUT', {
          applicationDeadline: '2024-12-15T00:00:00.000Z'
        }, '');
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('PUT', {
          applicationDeadline: '2024-12-15T00:00:00.000Z'
        }, userToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Access denied. Admin role required.');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        const request = createMockRequest('PUT', {
          applicationDeadline: '2024-12-15T00:00:00.000Z'
        }, token);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
      });
    });

    describe('Validation', () => {
      it('should return 400 for missing application deadline', async () => {
        const request = createMockRequest('PUT', {}, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Application deadline is required');
      });

      it('should return 400 for invalid date format', async () => {
        const request = createMockRequest('PUT', {
          applicationDeadline: 'invalid-date'
        }, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Invalid date format');
      });

      it('should return 400 for deadline after term end date', async () => {
        const request = createMockRequest('PUT', {
          applicationDeadline: '2025-05-01T00:00:00.000Z' // After term end date
        }, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Application deadline cannot be after term end date');
      });
    });

    describe('Business Logic', () => {
      it('should successfully update term deadline', async () => {
        const newDeadline = '2024-12-15T00:00:00.000Z';
        const request = createMockRequest('PUT', {
          applicationDeadline: newDeadline
        }, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.success).toBe(true);
        expect(data.term.id).toBe(testTermId);
        expect(data.term.applicationDeadline).toBe(newDeadline);
        
        // Verify the change was persisted in the database
        const updatedTerm = await db.query.terms.findFirst({
          where: eq(terms.id, testTermId)
        });
        expect(updatedTerm?.applicationDeadline?.toISOString()).toBe(newDeadline);
      });

      it('should return 404 for non-existent term', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('PUT', {
          applicationDeadline: '2024-12-15T00:00:00.000Z'
        }, adminToken, nonExistentId);
        const response = await PUT(request, { params: { id: nonExistentId } });
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('Term not found');
      });

      it('should handle setting deadline to null', async () => {
        const request = createMockRequest('PUT', {
          applicationDeadline: null
        }, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.success).toBe(true);
        expect(data.term.applicationDeadline).toBeNull();
        
        // Verify the change was persisted in the database
        const updatedTerm = await db.query.terms.findFirst({
          where: eq(terms.id, testTermId)
        });
        expect(updatedTerm?.applicationDeadline).toBeNull();
      });
    });

    describe('Data Formatting', () => {
      it('should return dates in ISO string format', async () => {
        const newDeadline = '2024-12-15T00:00:00.000Z';
        const request = createMockRequest('PUT', {
          applicationDeadline: newDeadline
        }, adminToken);
        const response = await PUT(request, { params: { id: testTermId } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(typeof data.term.applicationDeadline).toBe('string');
        expect(() => new Date(data.term.applicationDeadline)).not.toThrow();
      });
    });
  });
});
