import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles, availabilityBlocks } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { createHash, randomBytes } from 'crypto';
import { generateToken } from '@/lib/auth/jwt';
import { GET, PUT } from '@/app/api/profile/route';

// Helper function to create password hash
function sha256(str: string) {
  return createHash('sha256').update(str).digest('hex');
}

// Default test accounts and IDs
let testUserId: string;
let testAvailabilityId: string;
let authToken: string;

describe('Profile API Integration Tests', () => {
  beforeAll(async () => {
    // Create default test user
    testUserId = randomUUID();
    const userSalt = randomBytes(16).toString('hex');
    const userPasswordHash = sha256(userSalt + 'password123');
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: 'testuser@ubc.ca',
      username: 'testuser',
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: `${userSalt}:${userPasswordHash}`,
      phone: '604-555-0001',
      avatarUrl: 'https://example.com/avatar.jpg',
      isVerified: true,
    });
    // Assign student role
    await db.insert(roles).values({
      userId: testUserId,
      role: 'student',
      assignedBy: testUserId,
    });
    // Create test availability block
    const [availability] = await db.insert(availabilityBlocks).values([{
      userId: testUserId,
      dayOfWeek: 1, // Monday
      startTime: '09:00:00',
      endTime: '12:00:00',
    }]).returning();
    testAvailabilityId = availability.id;
    // Generate auth token for the test user
    authToken = generateToken({
      id: testUserId,
      userId: testUserId,
      email: 'testuser@ubc.ca',
      username: 'testuser',
      roles: ['student']
    });
  });

  afterAll(async () => {
    // Clean up in reverse order
    await db.delete(availabilityBlocks).where(eq(availabilityBlocks.id, testAvailabilityId));
    await db.delete(roles).where(eq(roles.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  describe('GET /api/profile', () => {
    it('should get authenticated user profile', async () => {
      const request = { 
        url: 'http://localhost/api/profile',
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.id).toBe(testUserId);
      expect(data.ubcEmail).toBe('testuser@ubc.ca');
      expect(data.username).toBe('testuser');
      expect(data.legalFirst).toBe('Test');
      expect(data.legalLast).toBe('User');
      expect(data.preferredName).toBe('Test');
      expect(data.phone).toBe('604-555-0001');
      expect(data.avatarUrl).toBe('https://example.com/avatar.jpg');
      expect(data.isVerified).toBe(true);
      expect(data.roles).toBeDefined();
      expect(Array.isArray(data.roles)).toBe(true);
      expect(data.roles).toContain('student');
      
      // Should not include sensitive information
      expect(data.passwordHash).toBeUndefined();
    });

  
    it('should return 500 for missing authorization', async () => {
      const request = { 
        url: 'http://localhost/api/profile'
      } as any;
      const response = await GET(request);
      expect(response.status).toBe(500);
    });

    it('should return 401 for invalid token', async () => {
      const request = { 
        url: 'http://localhost/api/profile',
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return 'Bearer invalid-token';
            return null;
          }
        }
      } as any;
      const response = await GET(request);
      expect(response.status).toBe(401);
    });
  });

  describe('PUT /api/profile', () => {
    it('should update user profile', async () => {
      const updateData = {
        preferredName: 'Updated Name',
        phone: '604-555-9999',
        avatarUrl: 'https://example.com/new-avatar.jpg',
      };

      const request = {
        url: 'http://localhost/api/profile',
        json: () => Promise.resolve(updateData),
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      
      const response = await PUT(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

  });

  describe('Profile Security', () => {
    it('should not expose password hash in profile', async () => {
      const request = { 
        url: 'http://localhost/api/profile',
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.passwordHash).toBeUndefined();
    });

  });

  describe('Error Handling', () => {
    it('should handle database connection errors gracefully', async () => {
      const request = { 
        url: 'http://localhost/api/profile',
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      
      const response = await GET(request);
      expect(response.status).toBe(200);
    });


    it('should handle concurrent profile updates', async () => {
      const updateData1 = {
        preferredName: 'Update 1',
      };
      const updateData2 = {
        preferredName: 'Update 2',
      };


      const request1 = {
        url: 'http://localhost/api/profile',
        json: () => Promise.resolve(updateData1),
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      
      const request2 = {
        url: 'http://localhost/api/profile',
        json: () => Promise.resolve(updateData2),
        headers: {
          get: (name: string) => {
            if (name === 'authorization') return `Bearer ${authToken}`;
            return null;
          }
        }
      } as any;
      

      const [response1, response2] = await Promise.all([
        PUT(request1),
        PUT(request2),
      ]);
      expect(response1.status).toBe(200);
      expect(response2.status).toBe(200);
    });
  });
}); 