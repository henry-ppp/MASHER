import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { GET, POST, PUT, DELETE, PATCH } from '@/app/api/admin/users/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let superAdminToken: string;
let schedulerToken: string;
let userToken: string;
let adminUserId: string;
let testUserId: string;

// Test data cleanup tracking
const testDataIds = {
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
    // Clean up roles first (respecting foreign keys)
    for (const userId of testDataIds.users) {
      await db.delete(roles).where(eq(roles.userId, userId));
    }
    // Clean up users
    for (const userId of testDataIds.users) {
      await db.delete(users).where(eq(users.id, userId));
    }
    testDataIds.users = [];
    testDataIds.roles = [];
  } catch (error) {
    // Ignore cleanup errors
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (
  method: 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH',
  body?: any,
  token: string = adminToken,
  userId?: string
) => {
  const url = userId 
    ? `http://localhost:3000/api/admin/users?id=${userId}`
    : 'http://localhost:3000/api/admin/users';
  
  return new NextRequest(url, {
    method,
    headers: {
      'authorization': `Bearer ${token}`,
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
};

describe('Admin Users API', () => {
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

    // Create a test user for testing operations
    const testData = generateUniqueTestData('testuser');
    const [testUser] = await db.insert(users).values({
      ubcEmail: testData.email,
      username: testData.username,
      legalFirst: testData.firstName,
      legalLast: testData.lastName,
      passwordHash: 'hash',
      isVerified: true,
    }).returning();

    testUserId = testUser.id;
    testDataIds.users.push(testUserId);

    // Generate test tokens with the actual admin user ID
    adminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['admin'],
      rememberMe: false
    }, false);
    superAdminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['super_admin'],
      rememberMe: false
    }, false);
    schedulerToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['ta_scheduler'],
      rememberMe: false
    }, false);
    userToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['student'],
      rememberMe: false
    }, false);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/users', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('GET', undefined, '');
        const response = await GET(request);
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('GET', undefined, userToken);
        const response = await GET(request);
        
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        const request = createMockRequest('GET', undefined, token);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
      });
    });

    describe('Business Logic', () => {
      it('should successfully fetch all users with roles', async () => {
        const request = createMockRequest('GET', undefined, adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify user structure
        const firstUser = data[0];
        expect(firstUser).toHaveProperty('id');
        expect(firstUser).toHaveProperty('ubcEmail');
        expect(firstUser).toHaveProperty('username');
        expect(firstUser).toHaveProperty('legalFirst');
        expect(firstUser).toHaveProperty('legalLast');
        expect(firstUser).toHaveProperty('roles');
        expect(Array.isArray(firstUser.roles)).toBe(true);
      });
    });
  });

  describe('POST /api/admin/users', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('POST', {
          ubcEmail: 'test@ubc.ca',
          username: 'testuser',
          legalFirst: 'Test',
          legalLast: 'User',
          roles: ['student']
        }, '');
        
        const response = await POST(request);
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('POST', {
          ubcEmail: 'test@ubc.ca',
          username: 'testuser',
          legalFirst: 'Test',
          legalLast: 'User',
          roles: ['student']
        }, userToken);
        
        const response = await POST(request);
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Validation', () => {
      it('should return 400 for missing required fields', async () => {
        const request = createMockRequest('POST', {
          ubcEmail: 'test@ubc.ca',
          // Missing username, legalFirst, legalLast
          roles: ['student']
        }, adminToken);
        
        const response = await POST(request);
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing required fields');
      });

      it('should return 400 for invalid roles', async () => {
        const request = createMockRequest('POST', {
          ubcEmail: 'test@ubc.ca',
          username: 'testuser',
          legalFirst: 'Test',
          legalLast: 'User',
          roles: ['invalid_role']
        }, adminToken);
        
        const response = await POST(request);
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Invalid roles');
      });
    });

    describe('Business Logic', () => {
      it('should successfully create a new user with roles', async () => {
        const userData = generateUniqueTestData('newuser');
        const request = createMockRequest('POST', {
          ubcEmail: userData.email,
          username: userData.username,
          legalFirst: userData.firstName,
          legalLast: userData.lastName,
          preferredName: 'Preferred',
          phone: '123-456-7890',
          roles: ['student', 'ta']
        }, adminToken);
        
        const response = await POST(request);
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('id');
        expect(data.ubcEmail).toBe(userData.email);
        expect(data.username).toBe(userData.username);
        expect(data.legalFirst).toBe(userData.firstName);
        expect(data.legalLast).toBe(userData.lastName);
        expect(data.preferredName).toBe('Preferred');
        expect(data.phone).toBe('123-456-7890');
        expect(data.isVerified).toBe(false);
        expect(data.isDeleted).toBe(false);
        expect(Array.isArray(data.roles)).toBe(true);
        expect(data.roles).toContain('student');
        expect(data.roles).toContain('ta');
        
        // Track for cleanup
        testDataIds.users.push(data.id);
      });
    });
  });

  describe('PUT /api/admin/users', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('PUT', {
          ubcEmail: 'updated@ubc.ca',
          username: 'updateduser',
          legalFirst: 'Updated',
          legalLast: 'User',
          roles: ['student']
        }, '');
        
        const response = await PUT(request);
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('PUT', {
          ubcEmail: 'updated@ubc.ca',
          username: 'updateduser',
          legalFirst: 'Updated',
          legalLast: 'User',
          roles: ['student']
        }, userToken);
        
        const response = await PUT(request);
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Validation', () => {
      it('should return 400 for missing required fields', async () => {
        const request = createMockRequest('PUT', {
          ubcEmail: 'updated@ubc.ca',
          // Missing username, legalFirst, legalLast
          roles: ['student']
        }, adminToken);
        
        const response = await PUT(request);
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBe('Missing required fields');
      });
    });

    describe('Business Logic', () => {
      it('should successfully update an existing user', async () => {
        const updateData = {
          ubcEmail: 'updated@ubc.ca',
          username: 'updateduser',
          legalFirst: 'Updated',
          legalLast: 'User',
          preferredName: 'Updated Preferred',
          phone: '987-654-3210',
          roles: ['instructor']
        };
        
        const request = createMockRequest('PUT', updateData, adminToken);
        const response = await PUT(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.ubcEmail).toBe(updateData.ubcEmail);
        expect(data.username).toBe(updateData.username);
        expect(data.legalFirst).toBe(updateData.legalFirst);
        expect(data.legalLast).toBe(updateData.legalLast);
        expect(data.preferredName).toBe(updateData.preferredName);
        expect(data.phone).toBe(updateData.phone);
        expect(Array.isArray(data.roles)).toBe(true);
        expect(data.roles).toContain('instructor');
      });
    });
  });

  describe('DELETE /api/admin/users', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('DELETE', undefined, '');
        const response = await DELETE(request);
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('DELETE', undefined, userToken);
        const response = await DELETE(request);
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Business Logic', () => {
      it('should successfully delete a user', async () => {
        const request = createMockRequest('DELETE', undefined, adminToken);
        const response = await DELETE(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.message).toBe('User deleted successfully');
      });
    });
  });

  describe('PATCH /api/admin/users', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('PATCH', {
          isVerified: true
        }, '');
        
        const response = await PATCH(request);
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest('PATCH', {
          isVerified: true
        }, userToken);
        
        const response = await PATCH(request);
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });
    });

    describe('Business Logic', () => {
      it('should successfully patch user verification status', async () => {
        const request = createMockRequest('PATCH', {
          isVerified: true
        }, adminToken);
        
        const response = await PATCH(request);
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.isVerified).toBe(true);
      });
    });
  });
});
