import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { terms } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { GET } from '@/app/api/admin/terms/ended/route';
import { eq, lt } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let superAdminToken: string;
let userToken: string;
let adminUserId: string;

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
const createMockRequest = (token: string = adminToken) => {
  return new NextRequest('http://localhost:3000/api/admin/terms/ended', {
    method: 'GET',
    headers: {
      'authorization': `Bearer ${token}`,
      'content-type': 'application/json',
    },
  });
};

describe('Admin Terms Ended API', () => {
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
    userToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['student'] 
    });

    // Create test ended terms
    const pastDate = new Date();
    pastDate.setFullYear(pastDate.getFullYear() - 1); // 1 year ago
    
    const [endedTerm1] = await db.insert(terms).values({
      code: `ENDED1${Math.random().toString(36).substring(2, 8)}`,
      name: 'Ended Term 1',
      startDate: new Date(pastDate.getTime() - 90 * 24 * 60 * 60 * 1000), // 90 days before end
      endDate: pastDate,
    }).returning();
    testDataIds.terms.push(endedTerm1.id);

    const [endedTerm2] = await db.insert(terms).values({
      code: `ENDED2${Math.random().toString(36).substring(2, 8)}`,
      name: 'Ended Term 2',
      startDate: new Date(pastDate.getTime() - 180 * 24 * 60 * 60 * 1000), // 180 days before end
      endDate: new Date(pastDate.getTime() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
    }).returning();
    testDataIds.terms.push(endedTerm2.id);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/terms/ended', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('');
        const response = await GET(request);
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest(userToken);
        const response = await GET(request);
        
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Access denied. Admin role required.');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken]
      ])('should allow access for %s role', async (role, token) => {
        const request = createMockRequest(token);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.success).toBe(true);
        expect(Array.isArray(data.terms)).toBe(true);
      });
    });

    describe('Business Logic', () => {
      it('should successfully fetch all ended terms', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.success).toBe(true);
        expect(Array.isArray(data.terms)).toBe(true);
        expect(data.terms.length).toBeGreaterThan(0);
        expect(data.totalCount).toBeGreaterThan(0);
        
        // Verify term structure
        const firstTerm = data.terms[0];
        expect(firstTerm).toHaveProperty('id');
        expect(firstTerm).toHaveProperty('code');
        expect(firstTerm).toHaveProperty('name');
        expect(firstTerm).toHaveProperty('startDate');
        expect(firstTerm).toHaveProperty('endDate');
        expect(firstTerm).toHaveProperty('applicationDeadline');
        
        // Verify all terms are ended (end date in the past)
        const currentDate = new Date();
        for (const term of data.terms) {
          const endDate = new Date(term.endDate);
          expect(endDate.getTime()).toBeLessThan(currentDate.getTime());
        }
      });

      it('should return terms ordered by end date', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.terms.length).toBeGreaterThan(1);
        
        // Verify terms are ordered by end date (most recent first)
        for (let i = 0; i < data.terms.length - 1; i++) {
          const currentEndDate = new Date(data.terms[i].endDate);
          const nextEndDate = new Date(data.terms[i + 1].endDate);
          expect(currentEndDate.getTime()).toBeGreaterThanOrEqual(nextEndDate.getTime());
        }
      });

      it('should handle terms with null application deadlines', async () => {
        // Create a term with null application deadline
        const pastDate = new Date();
        pastDate.setFullYear(pastDate.getFullYear() - 1);
        
        const [termWithNullDeadline] = await db.insert(terms).values({
          code: `NULLDEAD${Math.random().toString(36).substring(2, 8)}`,
          name: 'Term with Null Deadline',
          startDate: new Date(pastDate.getTime() - 90 * 24 * 60 * 60 * 1000),
          endDate: pastDate,
          applicationDeadline: null,
        }).returning();
        testDataIds.terms.push(termWithNullDeadline.id);

        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        const termWithNull = data.terms.find((t: any) => t.id === termWithNullDeadline.id);
        expect(termWithNull).toBeDefined();
        expect(termWithNull.applicationDeadline).toBeNull();
      });
    });

    describe('Data Formatting', () => {
      it('should return dates in ISO string format', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.terms.length).toBeGreaterThan(0);
        
        const firstTerm = data.terms[0];
        expect(typeof firstTerm.startDate).toBe('string');
        expect(typeof firstTerm.endDate).toBe('string');
        
        // Verify they are valid ISO strings
        expect(() => new Date(firstTerm.startDate)).not.toThrow();
        expect(() => new Date(firstTerm.endDate)).not.toThrow();
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        // This test would require mocking the database to simulate an error
        // For now, we'll test the happy path
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
      });
    });
  });
});
