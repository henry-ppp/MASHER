import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import { PUT, DELETE } from '@/app/api/admin/terms/[id]/route';
import { generateToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { terms } from '@/db/schema/academic';
import { eq } from 'drizzle-orm';

// Test data
let testTermId: string;
let adminToken: string;
let schedulerToken: string;
let superAdminToken: string;
let studentToken: string;

describe('Term ID API Integration Tests', () => {
  beforeAll(async () => {
    // Generate test tokens
    adminToken = generateToken({ 
      id: 'admin-test-user',
      userId: 'admin-test-user', 
      email: 'admin@test.com',
      username: 'admin-test',
      roles: ['admin'] 
    });

    schedulerToken = generateToken({ 
      id: 'scheduler-test-user',
      userId: 'scheduler-test-user', 
      email: 'scheduler@test.com',
      username: 'scheduler-test',
      roles: ['ta_scheduler'] 
    });

    superAdminToken = generateToken({ 
      id: 'super-admin-test-user',
      userId: 'super-admin-test-user', 
      email: 'superadmin@test.com',
      username: 'super-admin-test',
      roles: ['super_admin'] 
    });

    studentToken = generateToken({ 
      id: 'student-test-user',
      userId: 'student-test-user', 
      email: 'student@test.com',
      username: 'student-test',
      roles: ['student'] 
    });

    // Create test term
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [term] = await db.insert(terms).values({
      code: `TEST2025${uniqueSuffix}`,
      name: `Test Term 2025 ${uniqueSuffix}`,
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    }).returning();
    testTermId = term.id;
  });

  afterAll(async () => {
    // Clean up test data
    if (testTermId) {
      try {
        await db.delete(terms).where(eq(terms.id, testTermId));
      } catch (error) {
        console.log('Cleanup error (ignored):', error);
      }
    }
  });

  describe('PUT /api/admin/terms/[id]', () => {
    it('should update term with admin role', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, 
        json: async () => ({
          code: '2025W1UPDATED',
          name: 'Winter 2025 Updated',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.code).toBe('2025W1UPDATED');
      expect(data.name).toBe('Winter 2025 Updated');
    });

    it('should update term with ta_scheduler role', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${schedulerToken}` : null }, 
        json: async () => ({
          code: '2025S1',
          name: 'Summer 2025',
          startDate: '2025-05-01T00:00:00.000Z',
          endDate: '2025-08-15T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.code).toBe('2025S1');
      expect(data.name).toBe('Summer 2025');
    });

    it('should update term with super_admin role', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${superAdminToken}` : null }, 
        json: async () => ({
          code: '2025F1',
          name: 'Fall 2025',
          startDate: '2025-09-01T00:00:00.000Z',
          endDate: '2025-12-15T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.code).toBe('2025F1');
      expect(data.name).toBe('Fall 2025');
    });

    it('should reject student role', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${studentToken}` : null }, 
        json: async () => ({
          code: '2025W1',
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should handle missing authorization', async () => {
      const req = { 
        headers: { get: (n: string) => null }, 
        json: async () => ({
          code: '2025W1',
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should handle missing required fields', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, 
        json: async () => ({
          code: '2025W1',
        })
      } as any;

      const response = await PUT(req, { params: { id: testTermId } });
      expect(response.status).toBe(400);
      const data = await response.json();
      expect(data.error).toBe('Missing required fields');
    });

    it('should handle non-existent term', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, 
        json: async () => ({
          code: '2025W1',
          name: 'Winter 2025',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-25T23:59:59.000Z'
        })
      } as any;

      const response = await PUT(req, { params: { id: '00000000-0000-0000-0000-000000000000' } });
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toBe('Term not found');
    });
  });

  describe('DELETE /api/admin/terms/[id]', () => {
    let termToDeleteId: string;

    beforeEach(async () => {
      // Create a term to delete
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const [term] = await db.insert(terms).values({
        code: `DELETE${uniqueSuffix}`,
        name: `Term to Delete ${uniqueSuffix}`,
        startDate: new Date('2025-01-01'),
        endDate: new Date('2025-04-30'),
      }).returning();
      termToDeleteId = term.id;
    });

    it('should delete term with admin role', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }
      } as any;

      const response = await DELETE(req, { params: { id: termToDeleteId } });
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.id).toBe(termToDeleteId);
    });

    it('should reject ta_scheduler role for delete', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${schedulerToken}` : null }
      } as any;

      const response = await DELETE(req, { params: { id: termToDeleteId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should reject super_admin role for delete', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${superAdminToken}` : null }
      } as any;

      const response = await DELETE(req, { params: { id: termToDeleteId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should handle missing authorization for delete', async () => {
      const req = { 
        headers: { get: (n: string) => null }
      } as any;

      const response = await DELETE(req, { params: { id: termToDeleteId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should handle non-existent term for delete', async () => {
      const req = { 
        headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }
      } as any;

      const response = await DELETE(req, { params: { id: '00000000-0000-0000-0000-000000000000' } });
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toBe('Term not found');
    });
  });
});
