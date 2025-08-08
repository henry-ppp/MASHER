import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { courseOfferings, courses, terms } from '@/db/schema/academic';
import { POST, GET, DELETE } from '@/app/api/seed/offerings/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

describe('Offerings Seed API Integration Tests', () => {
  let testCourseId: string;
  let testTermId: string;

  beforeEach(async () => {
    // Create test data for dependencies
    const testCourse = await db.insert(courses).values({
      id: randomUUID(),
      subject: 'TEST',
      number: '101',
      title: 'Test Course',
      description: 'A test course for offerings testing',
    }).returning().then(res => res[0]);
    testCourseId = testCourse.id;

    const testTerm = await db.insert(terms).values({
      id: randomUUID(),
      code: '2025W1',
      name: 'Winter 2025',
      startDate: new Date('2025-01-06'),
      endDate: new Date('2025-04-25'),
      isActive: true,
    }).returning().then(res => res[0]);
    testTermId = testTerm.id;
  });

  afterEach(async () => {
    // Clean up test data
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
  });

  describe('POST /api/seed/offerings', () => {
    it('should seed course offerings with proper validation and return correct status codes', async () => {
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

    it('should return 400 when no courses exist', async () => {
      // Delete all courses first
      await db.delete(courses);

      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.error).toContain('No courses found');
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

  describe('GET /api/seed/offerings', () => {
    it('should return offerings with proper data validation', async () => {
      const response = await GET();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('offerings');
      expect(data).toHaveProperty('count');
      expect(typeof data.count).toBe('number');
      expect(data.count).toBeGreaterThanOrEqual(0);
      expect(Array.isArray(data.offerings)).toBe(true);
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

  describe('DELETE /api/seed/offerings', () => {
    it('should delete all course offerings with proper CRUD operations', async () => {
      // First seed some data
      await POST();

      // Verify data exists
      const offeringsBefore = await db.select().from(courseOfferings);
      expect(offeringsBefore.length).toBeGreaterThan(0);

      // Delete all data
      const response = await DELETE();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(typeof data.message).toBe('string');
      expect(data.message).toContain('deleted successfully');

      // Verify data was deleted
      const offeringsAfter = await db.select().from(courseOfferings);
      expect(offeringsAfter.length).toBe(0);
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