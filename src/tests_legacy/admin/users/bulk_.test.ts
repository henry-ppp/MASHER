import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { POST, DELETE } from '@/app/api/admin/users/bulk/route';
import { eq, inArray } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

// Test data tracking for proper isolation
let adminUserId: string;
let testUserIds: string[] = [];

// Mock JWT verification
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn((token: string) => {
    if (token === 'valid-admin-token') {
      return { id: adminUserId, roles: ['admin'] };
    }
    return null;
  }),
}));

// Helper function to generate unique test data
const generateUniqueTestData = (prefix: string) => {
  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return {
    ubc_email: `${prefix}.${uniqueSuffix}@ubc.ca`,
    username: `${prefix}${uniqueSuffix}`,
    legal_first_name: `${prefix}First`,
    legal_last_name: `${prefix}Last`,
    preferred_name: `${prefix}Preferred`,
    phone_number: '123-456-7890'
  };
};

// Helper function to clean up test data
const cleanupTestData = async () => {
  try {
    // Clean up roles first (respecting foreign keys)
    for (const userId of testUserIds) {
      await db.delete(roles).where(eq(roles.userId, userId));
    }
    // Clean up users
    for (const userId of testUserIds) {
      await db.delete(users).where(eq(users.id, userId));
    }
    testUserIds = [];
  } catch (error) {
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (method: 'POST' | 'DELETE', body?: any, token: string = 'valid-admin-token', importId?: string) => {
  const url = importId 
    ? `http://localhost:3000/api/admin/users/bulk?importId=${importId}`
    : 'http://localhost:3000/api/admin/users/bulk'; 
  
  return new NextRequest(url, {
    method,
    headers: {
      'authorization': `Bearer ${token}`, 
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
};

describe('Admin Users Bulk API', () => {
  beforeAll(async () => {
    // Create test admin user for authentication
    const adminData = generateUniqueTestData('admin');
    const [adminUser] = await db.insert(users).values({
      ubcEmail: adminData.ubc_email,
      username: adminData.username,
      legalFirst: adminData.legal_first_name,
      legalLast: adminData.legal_last_name,
      preferredName: adminData.preferred_name,
      phone: adminData.phone_number,
      passwordHash: 'hash',
      isVerified: true,
    }).returning(); 

    // Create admin role for the test user
    await db.insert(roles).values({
      userId: adminUser.id,
      role: 'admin',
      assignedBy: adminUser.id,
    });

    adminUserId = adminUser.id;
    testUserIds.push(adminUser.id);
  });

  afterAll(async () => {
    await cleanupTestData();
  });

  beforeEach(() => {
    // Reset test data tracking for each test
    testUserIds = testUserIds.filter(id => id === adminUserId);
  });

  afterEach(async () => {
    // Clean up any test data created during the test
    const currentTestUserIds = testUserIds.filter(id => id !== adminUserId);
    for (const userId of currentTestUserIds) {
      await db.delete(roles).where(eq(roles.userId, userId));
      await db.delete(users).where(eq(users.id, userId));
    }
    testUserIds = testUserIds.filter(id => id === adminUserId);
  });

  describe('POST /api/admin/users/bulk', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const testUsers = [
          {
            ...generateUniqueTestData('unauth'),
            roles: 'student'
          }
        ];

        const request = createMockRequest('POST', testUsers, ''); 
        const response = await POST(request);
        
        expect(response.status).toBe(401); 
        const data = await response.json();
        expect(data.message).toBe('Unauthorized');
      });

      it('should return 401 for invalid token', async () => {
        const testUsers = [
          {
            ...generateUniqueTestData('invalid'),
            roles: 'student'
          }
        ];

        const request = createMockRequest('POST', testUsers, 'invalid-token'); 
        const response = await POST(request);
        
        expect(response.status).toBe(401); 
        const data = await response.json();
        expect(data.message).toBe('Invalid token');
      });
    });

    describe('Input Validation', () => {
      it('should return 400 for non-array data', async () => {
        const nonArrayData = {
          ...generateUniqueTestData('nonarray'),
          roles: 'student'
        };

        const request = createMockRequest('POST', nonArrayData); 
        const response = await POST(request);
        
        expect(response.status).toBe(400); 
        const data = await response.json();
        expect(data.message).toBe('Data must be an array');
      });

      it('should handle empty array', async () => {
        const emptyArray: any[] = [];

        const request = createMockRequest('POST', emptyArray); 
        const response = await POST(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.imported).toBe(0);
        expect(data.importId).toBeDefined();
      });
    });

    describe('Business Logic', () => {
      it('should successfully import multiple users', async () => {
        const testUsers = [
          {
            ...generateUniqueTestData('bulk1'),
            roles: 'student'
          },
          {
            ...generateUniqueTestData('bulk2'),
            roles: 'instructor,student'
          },
          {
            ...generateUniqueTestData('bulk3'),
            roles: 'ta_scheduler'
          }
        ];

        const request = createMockRequest('POST', testUsers); 
        const response = await POST(request);
        
        expect(response.status).toBe(200); 
        const data = await response.json();
        
        expect(data.importId).toBeDefined();
        expect(data.imported).toBe(3);
        expect(data.errors).toBeUndefined();
        
        // Verify users were created in database
        for (const testUser of testUsers) {
          const createdUser = await db.select().from(users).where(eq(users.ubcEmail, testUser.ubc_email));
          expect(createdUser.length).toBe(1);
          testUserIds.push(createdUser[0].id);
        }
      });

      it('should handle duplicate users gracefully', async () => {
        const userData = generateUniqueTestData('duplicate');
        
        // Create first user
        const [existingUser] = await db.insert(users).values({
          ubcEmail: userData.ubc_email,
          username: userData.username,
          legalFirst: userData.legal_first_name,
          legalLast: userData.legal_last_name,
          preferredName: userData.preferred_name,
          phone: userData.phone_number,
          passwordHash: 'hash',
          isVerified: true,
        }).returning();
        testUserIds.push(existingUser.id);

        const testUsers = [
          {
            ubc_email: userData.ubc_email, // Same email as existing user
            username: `${userData.username}2`,
            legal_first_name: 'Duplicate',
            legal_last_name: 'User',
            preferred_name: 'Duplicate',
            phone_number: '123-456-7890',
            roles: 'student'
          },
          {
            ...generateUniqueTestData('new'),
            roles: 'instructor'
          }
        ];

        const request = createMockRequest('POST', testUsers); 
        const response = await POST(request);
        
        expect(response.status).toBe(200); 
        const data = await response.json();
        
        expect(data.importId).toBeDefined();
        expect(data.imported).toBe(1); // Only the new user was imported
        expect(data.errors).toBeDefined();
        expect(data.errors.length).toBe(1);
        expect(data.errors[0].email).toBe(userData.ubc_email);
        expect(data.errors[0].error).toBe('User already exists');
        
        // Verify only the new user was created
        const newUser = await db.select().from(users).where(eq(users.ubcEmail, testUsers[1].ubc_email));
        expect(newUser.length).toBe(1);
        testUserIds.push(newUser[0].id);
      });

      it('should reactivate deleted users', async () => {
        const userData = generateUniqueTestData('reactivate');
        
        // Create a deleted user
        const [deletedUser] = await db.insert(users).values({
          ubcEmail: userData.ubc_email,
          username: userData.username,
          legalFirst: userData.legal_first_name,
          legalLast: userData.legal_last_name,
          preferredName: userData.preferred_name,
          phone: userData.phone_number,
          passwordHash: 'hash',
          isVerified: true,
          isDeleted: true,
          deletedAt: new Date()
        }).returning();
        testUserIds.push(deletedUser.id);

        const testUsers = [
          {
            ubc_email: userData.ubc_email, // Same email as deleted user
            username: `${userData.username}updated`,
            legal_first_name: 'Reactivated',
            legal_last_name: 'User',
            preferred_name: 'Reactivated',
            phone_number: '123-456-7890',
            roles: 'student,instructor'
          }
        ];

        const request = createMockRequest('POST', testUsers); 
        const response = await POST(request);
        
        expect(response.status).toBe(200); 
        const data = await response.json();
        
        expect(data.importId).toBeDefined();
        expect(data.imported).toBe(1);
        expect(data.errors).toBeUndefined();
        
        // Verify user was reactivated
        const reactivatedUser = await db.select().from(users).where(eq(users.id, deletedUser.id));
        expect(reactivatedUser[0].isDeleted).toBe(false);
        expect(reactivatedUser[0].deletedAt).toBeNull();
        expect(reactivatedUser[0].username).toBe(`${userData.username}updated`);
      });

      it('should handle invalid roles gracefully', async () => {
        const testUsers = [
          {
            ...generateUniqueTestData('invalidrole'),
            roles: 'invalid_role'
          },
          {
            ...generateUniqueTestData('validrole'),
            roles: 'student'
          }
        ];

        const request = createMockRequest('POST', testUsers); 
        const response = await POST(request);
        
        expect(response.status).toBe(200); 
        const data = await response.json();
        
        expect(data.importId).toBeDefined();
        // Only the valid user was imported
        expect(data.imported).toBe(1); 
        expect(data.errors).toBeDefined();
        expect(data.errors.length).toBe(1);
        expect(data.errors[0].error).toContain('Invalid role');
        
        // Verify only the valid user was created
        const validUser = await db.select().from(users).where(eq(users.ubcEmail, testUsers[1].ubc_email));
        expect(validUser.length).toBe(1);
        testUserIds.push(validUser[0].id);
      });
    });
  });

  describe('DELETE /api/admin/users/bulk', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('DELETE', undefined, '', 'test-import-id'); 
        const response = await DELETE(request);
        
        expect(response.status).toBe(401); 
        const data = await response.json();
        expect(data.message).toBe('Unauthorized');
      });

      it('should return 401 for invalid token', async () => {
        const request = createMockRequest('DELETE', undefined, 'invalid-token', 'test-import-id'); 
        const response = await DELETE(request);
        
        expect(response.status).toBe(401); 
        const data = await response.json();
        expect(data.message).toBe('Invalid token');
      });
    });

    describe('Input Validation', () => {
      it('should return 400 for missing import ID', async () => {
        const request = createMockRequest('DELETE'); // No importId parameter
        const response = await DELETE(request);
        
        expect(response.status).toBe(400); 
        const data = await response.json();
        expect(data.message).toBe('Import ID is required');
      });
    });

    describe('Business Logic', () => {
      it('should return 404 for non-existent import', async () => {
        const nonExistentImportId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('DELETE', undefined, 'valid-admin-token', nonExistentImportId);
        const response = await DELETE(request);
        
        expect(response.status).toBe(404); 
        const data = await response.json();
        expect(data.message).toBe('Import not found');
      });

      it('should successfully revert an import', async () => {
        // First, create an import
        const testUsers = [
          {
            ...generateUniqueTestData('revert1'),
            roles: 'student'
          },
          {
            ...generateUniqueTestData('revert2'),
            roles: 'instructor'
          }
        ];

        const postRequest = createMockRequest('POST', testUsers); 
        const postResponse = await POST(postRequest);
        const postData = await postResponse.json();
        
        expect(postData.imported).toBe(2);
        const importId = postData.importId;

        // Verify users were created
        for (const testUser of testUsers) {
          const createdUser = await db.select().from(users).where(eq(users.ubcEmail, testUser.ubc_email));
          expect(createdUser.length).toBe(1);
          testUserIds.push(createdUser[0].id);
        }

        // Now revert the import
        const deleteRequest = createMockRequest('DELETE', undefined, 'valid-admin-token', importId);
        const deleteResponse = await DELETE(deleteRequest);
        
        expect(deleteResponse.status).toBe(200); 
        const deleteData = await deleteResponse.json();
        expect(deleteData.message).toBe('Import reverted successfully');

        // Verify users were soft deleted
        for (const testUser of testUsers) {
          const deletedUser = await db.select().from(users).where(eq(users.ubcEmail, testUser.ubc_email));
          expect(deletedUser[0].isDeleted).toBe(true);
          expect(deletedUser[0].deletedAt).toBeTruthy();
        }
      });
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle malformed request body gracefully', async () => {
      const request = new NextRequest('http://localhost:3000/api/admin/users/bulk', {
        method: 'POST',
        headers: {
          'authorization': 'Bearer valid-admin-token',
          'content-type': 'application/json',
        },
        body: 'invalid json',
      });
      
      const response = await POST(request);
      expect(response.status).toBe(500); // JSON parsing error
    });
  });
});
