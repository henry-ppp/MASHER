import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { applicationData, taApplications, terms } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/application-data/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('Application Data Seed API Integration Tests', () => {
  let testApplicationId: string;
  let testTermId: string;

  beforeEach(async () => {
    // Create test data for dependencies
    const testTerm = await db.insert(terms).values({
      code: '2025W1',
      name: 'Winter 2025',
      startDate: new Date('2025-01-06'),
      endDate: new Date('2025-04-25'),
    }).returning().then(res => res[0]);
    testTermId = testTerm.id;

    const testApplication = await db.insert(taApplications).values({
      applicantId: randomUUID(),
      status: 'pending',
    }).returning().then(res => res[0]);
    testApplicationId = testApplication.id;
  });

  afterEach(async () => {
    // Clean up test data
    await db.delete(applicationData);
    await db.delete(taApplications);
    await db.delete(terms);
  });

  describe('POST /api/seed/application-data', () => {
    it('should seed application data with proper validation and return correct status codes', async () => {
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
        expect(data).toHaveProperty('fixedCount');
        expect(typeof data.fixedCount).toBe('number');
      }
    });

    it('should return 400 when no TA applications exist', async () => {
      // Delete all applications first
      await db.delete(taApplications);

      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('No TA applications found');
    });

    it('should return 400 when no terms exist', async () => {
      // Delete all terms first
      await db.delete(terms);

      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('No terms found');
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

  describe('GET /api/seed/application-data', () => {
    it('should return application data count with proper data validation', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('count');
      expect(typeof data.count).toBe('number');
      expect(data.count).toBeGreaterThanOrEqual(0);
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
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

  describe('DELETE /api/seed/application-data', () => {
    it('should delete all application data with proper CRUD operations', async () => {
      // First seed some data
      await POST();

      // Verify data exists
      const dataBefore = await db.select().from(applicationData);
      expect(dataBefore.length).toBeGreaterThan(0);

      // Delete all data
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('deleted successfully');

      // Verify data was deleted
      const dataAfter = await db.select().from(applicationData);
      expect(dataAfter.length).toBe(0);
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
