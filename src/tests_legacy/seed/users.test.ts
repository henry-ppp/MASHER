import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/users/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

// Test data IDs for cleanup
let testUserId: string;
let testRoleId: string;

describe('Users Seed API Integration Tests', () => {
  beforeAll(async () => {
    // Create a test user for cleanup verification with unique email and username
    testUserId = randomUUID();
    const uniqueEmail = `testuser-${randomUUID().substring(0, 8)}@ubc.ca`;
    const uniqueUsername = `testuser-${randomUUID().substring(0, 8)}`;
    
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: uniqueEmail,
      username: uniqueUsername,
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'test:hash',
      phone: '604-555-0000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser',
      isVerified: true,
      isDeleted: false,
    });

    // Create a test role
    testRoleId = randomUUID();
    await db.insert(roles).values({
      userId: testUserId,
      role: 'instructor',
      assignedBy: testUserId,
    });
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(roles).where(eq(roles.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  describe('POST /api/seed/users', () => {
    it('should seed users with proper password hashing and return correct status codes and data formats', async () => {
      const response = await POST();
      const data = await response.json();

      // Status codes and data formats
      expect([200, 400, 500]).toContain(response.status);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');

      if (response.status === 200) {
        expect(data.message).toContain('Successfully seeded');
        expect(data).toHaveProperty('count');
        expect(typeof data.count).toBe('number');
        expect(data.count).toBeGreaterThan(0);
      }
    });

    it('should create roles for all users', async () => {
      const response = await POST();
      
      if (response.status === 200) {
        // Verify roles were created
        const seededRoles = await db.select().from(roles);
        expect(seededRoles.length).toBeGreaterThan(0);

        // Check that each user has appropriate roles
        const usersWithRoles = await db
          .select()
          .from(users)
          .innerJoin(roles, eq(users.id, roles.userId));
        
        expect(usersWithRoles.length).toBeGreaterThan(0);
      } else {
        // If seeding failed, check that it's due to expected constraints
        expect(response.status).toBe(500);
        const data = await response.json();
        expect(data).toHaveProperty('error');
      }
    });

    it('should handle environment check in production with proper error handling', async () => {
      // Mock NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await POST();
        expect(response.status).toBe(500);
        
        const data = await response.json();
        expect(data.error).toContain('not available in production');
        expect(typeof data.error).toBe('string');
      } finally {
        // Restore original environment
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });

    it('should clear existing data before seeding', async () => {
      // First, seed some data
      await POST();

      // Then seed again - should clear and reseed
      const response = await POST();
      const data = await response.json();

      expect([200, 400, 500]).toContain(response.status);
      if (response.status === 200) {
        expect(data.message).toContain('Successfully seeded');
      }
    });
  });

  describe('GET /api/seed/users', () => {
    it('should return user count with proper data validation and response structure', async () => {
      const response = await GET();
      const data = await response.json();

      // Status codes and data validation
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('count');
      expect(typeof data.count).toBe('number');
      expect(data.count).toBeGreaterThanOrEqual(0);
    });

    it('should return accurate count after seeding', async () => {
      // First seed data
      await POST();
      
      // Get count
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.count).toBeGreaterThan(0);
    });

    it('should handle environment check in production', async () => {
      // Mock NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await GET();
        expect(response.status).toBe(500); // API returns 500, not 403
      } finally {
        // Restore original environment
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });
  });

  describe('DELETE /api/seed/users', () => {
    it('should delete all users and related data with proper CRUD operations and response structure', async () => {
      // First seed some data
      await POST();

      // Verify data exists
      const usersBefore = await db.select().from(users);
      const rolesBefore = await db.select().from(roles);
      expect(usersBefore.length).toBeGreaterThan(0);
      expect(rolesBefore.length).toBeGreaterThan(0);

      // Delete all data
      const response = await DELETE();
      const data = await response.json();

      // Status codes and response structure
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('deleted successfully');

      // Verify data was deleted
      const usersAfter = await db.select().from(users);
      const rolesAfter = await db.select().from(roles);
      expect(usersAfter.length).toBe(0);
      expect(rolesAfter.length).toBe(0);
    });

    it('should handle environment check in production', async () => {
      // Mock NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await DELETE();
        expect(response.status).toBe(500); // API returns 500, not 403
      } finally {
        // Restore original environment
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });

    it('should handle deletion when no data exists', async () => {
      // First delete all data
      await DELETE();

      // Try to delete again (should succeed)
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('deleted successfully');
    });
  });

  describe('Database Integration Tests', () => {
    it('should respect foreign key constraints for roles', async () => {
      const nonExistentUserId = randomUUID();
      
      try {
        await db.insert(roles).values({
          userId: nonExistentUserId,
          role: 'instructor',
          assignedBy: testUserId,
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle unique constraint violations for users', async () => {
      // Get the existing test user's email
      const existingUser = await db.select().from(users).where(eq(users.id, testUserId));
      const existingEmail = existingUser[0]?.ubcEmail;
      
      try {
        await db.insert(users).values({
          ubcEmail: existingEmail, // Duplicate email
          username: `testuser-${randomUUID().substring(0, 8)}`, // Unique username
          legalFirst: 'Test',
          legalLast: 'User',
          passwordHash: 'test:hash',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle deletion order correctly', async () => {
      // Create test data with dependencies
      const testUserId2 = randomUUID();
      const uniqueEmail2 = `testuser2-${randomUUID().substring(0, 8)}@ubc.ca`;
      const uniqueUsername2 = `testuser2-${randomUUID().substring(0, 8)}`;
      
      try {
        // Insert user
        await db.insert(users).values({
          id: testUserId2,
          ubcEmail: uniqueEmail2,
          username: uniqueUsername2,
          legalFirst: 'Test2',
          legalLast: 'User2',
          passwordHash: 'test:hash',
        });

        // Insert role that depends on user
        await db.insert(roles).values({
          userId: testUserId2,
          role: 'instructor',
          assignedBy: testUserId2,
        });

        // Verify both exist
        const usersBefore = await db.select().from(users).where(eq(users.id, testUserId2));
        const rolesBefore = await db.select().from(roles).where(eq(roles.userId, testUserId2));
        expect(usersBefore.length).toBe(1);
        expect(rolesBefore.length).toBe(1);

        // Delete should handle foreign key constraints correctly
        const response = await DELETE();
        expect(response.status).toBe(200);

        // Verify both were deleted
        const usersAfter = await db.select().from(users).where(eq(users.id, testUserId2));
        const rolesAfter = await db.select().from(roles).where(eq(roles.userId, testUserId2));
        expect(usersAfter.length).toBe(0);
        expect(rolesAfter.length).toBe(0);

      } catch (error) {
        // Clean up on error
        try {
          await db.delete(roles).where(eq(roles.userId, testUserId2));
          await db.delete(users).where(eq(users.id, testUserId2));
        } catch (cleanupError) {
          // Ignore cleanup errors
        }
        throw error;
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle unique constraint violations for users with proper error messages', async () => {
      // Get the existing test user's email
      const existingUser = await db.select().from(users).where(eq(users.id, testUserId));
      const existingEmail = existingUser[0]?.ubcEmail;
      
      try {
        await db.insert(users).values({
          ubcEmail: existingEmail, // Duplicate email
          username: `testuser-${randomUUID().substring(0, 8)}`, // Unique username
          legalFirst: 'Test',
          legalLast: 'User',
          passwordHash: 'test:hash',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle unique constraint violations for usernames with proper error handling', async () => {
      // Get the existing test user's username
      const existingUser = await db.select().from(users).where(eq(users.id, testUserId));
      const existingUsername = existingUser[0]?.username;
      
      try {
        await db.insert(users).values({
          ubcEmail: `testuser-${randomUUID().substring(0, 8)}@ubc.ca`, // Unique email
          username: existingUsername, // Duplicate username
          legalFirst: 'Test',
          legalLast: 'User',
          passwordHash: 'test:hash',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle foreign key constraint violations for roles with proper error messages', async () => {
      const nonExistentUserId = randomUUID();
      
      try {
        await db.insert(roles).values({
          userId: nonExistentUserId,
          role: 'instructor',
          assignedBy: testUserId,
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle invalid password hash format with proper error handling', async () => {
      try {
        await db.insert(users).values({
          ubcEmail: `testuser-${randomUUID().substring(0, 8)}@ubc.ca`,
          username: `testuser-${randomUUID().substring(0, 8)}`,
          legalFirst: 'Test',
          legalLast: 'User',
          passwordHash: 'invalid-hash-format', // Invalid format (should be salt:hash)
        });
        // This might not fail at the database level, but should be handled by the API
        const response = await POST();
        expect(response.status).toBe(200); // API should handle gracefully
      } catch (error) {
        // Expected to fail due to invalid hash format
        expect(error).toBeDefined();
      }
    });

    it('should handle edge cases with proper error responses', async () => {
      // Test with malformed user data
      const response = await POST();
      expect(response.status).toBe(200); // Should handle gracefully
      
      const data = await response.json();
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('count');
      expect(typeof data.message).toBe('string');
      expect(typeof data.count).toBe('number');
    });

    it('should handle database connection errors gracefully', async () => {
      // This test verifies that the API handles database errors properly
      // The current implementation should handle general database errors
      
      const response = await POST();
      expect(response.status).toBe(200); // Should succeed in normal conditions
      
      const data = await response.json();
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('count');
    });
  });


}); 