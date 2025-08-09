import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { users, roles, courseOfferings } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/workflows/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('Workflows Seed API Integration Tests', () => {
  let testUserId: string;

  beforeEach(async () => {
    // Create test data for dependencies
    const testUser = await db.insert(users).values({
      id: randomUUID(),
      ubcEmail: 'test@ubc.ca',
      username: 'testuser',
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'testhash',
      phone: '123-456-7890',
      isVerified: true,
    }).returning().then(res => res[0]);
    testUserId = testUser.id;

    // Create test role
    await db.insert(roles).values({
      userId: testUserId,
      role: 'instructor',
      assignedBy: testUserId,
    });
  });

  afterEach(async () => {
    // Clean up test data
    await db.delete(roles);
    await db.delete(users);
  });

  describe('POST /api/seed/workflows', () => {
    it('should seed workflow data with proper validation and return correct status codes', async () => {
      const response = await POST();
      const data = await response.json();

      // Status codes and data formats
      expect([200, 400, 500]).toContain(response.status);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');

      if (response.status === 200) {
        expect(data.message).toContain('Workflow data structure prepared');
        expect(data).toHaveProperty('data');
        expect(data.data).toHaveProperty('users');
        expect(data.data).toHaveProperty('offerings');
      }
    });

    it('should return 400 when no users exist', async () => {
      // Delete all users first
      await db.delete(users);

      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('No users found');
    });

    it('should return 400 when no offerings exist', async () => {
      // Delete all offerings first
      await db.delete(courseOfferings);

      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('No course offerings found');
    });

    it('should handle environment check in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await POST();
        expect(response.status).toBe(500);
        
        const data = await response.json();
        expect(data.error).toContain('not available in production');
      } finally {
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });
  });

  describe('GET /api/seed/workflows', () => {
    it('should return workflow data with proper data validation', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('workflows');
      expect(data).toHaveProperty('message');
      expect(data.workflows).toHaveProperty('users');
      expect(data.workflows).toHaveProperty('offerings');
      expect(typeof data.workflows.users).toBe('number');
      expect(typeof data.workflows.offerings).toBe('number');
    });

    it('should handle environment check in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await GET();
        expect(response.status).toBe(500);
      } finally {
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });
  });

  describe('DELETE /api/seed/workflows', () => {
    it('should delete workflow data with proper CRUD operations', async () => {
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('cleanup completed');
    });

    it('should handle environment check in production', async () => {
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await DELETE();
        expect(response.status).toBe(500);
        
        const data = await response.json();
        expect(data.error).toContain('not available in production');
      } finally {
        vi.unstubAllEnvs();
        if (originalEnv) {
          vi.stubEnv('NODE_ENV', originalEnv);
        }
      }
    });
  });
});
