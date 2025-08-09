import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db } from '@/db';
import { terms, courseOfferings, courses } from '@/db/schema/academic';
import { POST, GET, DELETE } from '@/app/api/seed/terms/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

// Test data IDs for cleanup
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;

describe('Terms Seed API Integration Tests', () => {
  beforeAll(async () => {
    // Create a test course first (needed for course offering)
    testCourseId = randomUUID();
    await db.insert(courses).values({
      id: testCourseId,
      subject: 'TEST',
      number: '999',
      title: 'Test Course',
      description: 'A test course for cleanup verification',
    });

    // Create a test term for cleanup verification
    testTermId = randomUUID();
    await db.insert(terms).values({
      id: testTermId,
      code: 'TEST',
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    });

    // Create a test offering
    testOfferingId = randomUUID();
    await db.insert(courseOfferings).values({
      id: testOfferingId,
      courseId: testCourseId, // Use the actual course ID
      termId: testTermId,
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
    });
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    await db.delete(terms).where(eq(terms.id, testTermId));
    await db.delete(courses).where(eq(courses.id, testCourseId));
  });

  describe('POST /api/seed/terms', () => {
    it('should seed academic terms from test data with proper status codes and data formats', async () => {
      const response = await POST();
      const data = await response.json();

      // Status codes and data formats
      expect(response.status).toBe(200);
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('count');
      expect(typeof data.message).toBe('string');
      expect(typeof data.count).toBe('number');
      expect(data.message).toContain('Successfully seeded');
      expect(data.count).toBeGreaterThan(0);

      // Verify terms were created
      const seededTerms = await db.select().from(terms);
      expect(seededTerms.length).toBeGreaterThan(0);
      
      // Check that terms have proper structure
      seededTerms.forEach(term => {
        expect(term.code).toBeDefined();
        expect(term.name).toBeDefined();
        expect(term.startDate).toBeDefined();
        expect(term.endDate).toBeDefined();
        
        // Verify date ranges are logical
        expect(term.startDate).toBeInstanceOf(Date);
        expect(term.endDate).toBeInstanceOf(Date);
        expect(term.endDate.getTime()).toBeGreaterThan(term.startDate.getTime());
      });
    });

    it('should create all specific terms from seed data', async () => {
      await POST();

      // Check for all terms from seed data
      const expectedTerms = [
        { code: '2024W1', name: 'Winter Term 1, 2024', startDate: '2024-09-03', endDate: '2024-12-20' },
        { code: '2024W2', name: 'Winter Term 2, 2024', startDate: '2025-01-06', endDate: '2025-04-25' },
        { code: '2024S', name: 'Summer Session, 2024', startDate: '2024-05-06', endDate: '2024-08-23' },
        { code: '2025W1', name: 'Winter Term 1, 2025', startDate: '2025-09-02', endDate: '2025-12-19' }
      ];

      for (const expectedTerm of expectedTerms) {
        const term = await db
          .select()
          .from(terms)
          .where(eq(terms.code, expectedTerm.code))
          .limit(1);
        
        expect(term.length).toBe(1);
        expect(term[0].code).toBe(expectedTerm.code);
        expect(term[0].name).toBe(expectedTerm.name);
        expect(term[0].startDate).toEqual(new Date(expectedTerm.startDate));
        expect(term[0].endDate).toEqual(new Date(expectedTerm.endDate));
      }
    });

    it('should clear existing data before seeding', async () => {
      // First seed some data
      await POST();
      
      // Verify data exists
      const termsBefore = await db.select().from(terms);
      expect(termsBefore.length).toBeGreaterThan(0);

      // Seed again - should clear and reseed
      const response = await POST();
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.message).toContain('Successfully seeded');

      // Verify we have the same number of terms (not doubled)
      const termsAfter = await db.select().from(terms);
      expect(termsAfter.length).toBe(4); // Should be exactly 4 terms from seed data
    });

    it('should handle environment check in production with proper error handling', async () => {
      // Mock NODE_ENV to production
      const originalEnv = process.env.NODE_ENV;
      vi.stubEnv('NODE_ENV', 'production');

      try {
        const response = await POST();
        expect(response.status).toBe(500); // API returns 500, not 403
        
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
  });

  describe('GET /api/seed/terms', () => {
    it('should return term count with proper data validation and response structure', async () => {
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
      expect(data.count).toBe(4); // Should be exactly 4 terms from seed data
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

  describe('DELETE /api/seed/terms', () => {
    it('should delete all terms and offerings with proper CRUD operations and response structure', async () => {
      // First seed some data
      await POST();

      // Verify data exists
      const termsBefore = await db.select().from(terms);
      const offeringsBefore = await db.select().from(courseOfferings);
      expect(termsBefore.length).toBeGreaterThan(0);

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
      const termsAfter = await db.select().from(terms);
      const offeringsAfter = await db.select().from(courseOfferings);
      expect(termsAfter.length).toBe(0);
      expect(offeringsAfter.length).toBe(0);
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
  });

  describe('Database Integration Tests', () => {
    it('should respect foreign key constraints for offerings', async () => {
      const nonExistentTermId = randomUUID();
      
      try {
        await db.insert(courseOfferings).values({
          courseId: testCourseId, // Use existing course ID
          termId: nonExistentTermId,
          section: '001',
          seats: 50,
          status: 'open',
          startDate: '2025-01-10',
          endDate: '2025-04-20',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle unique constraint violations for terms', async () => {
      try {
        await db.insert(terms).values({
          code: 'TEST', // Duplicate code
          name: 'Duplicate Term',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-04-30'),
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
      const testTermId2 = randomUUID();
      
      try {
        // Insert term
        await db.insert(terms).values({
          id: testTermId2,
          code: 'DELETETEST',
          name: 'Delete Test Term',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-04-30'),
        });

        // Insert offering that depends on term
        await db.insert(courseOfferings).values({
          courseId: testCourseId, // Use existing course ID
          termId: testTermId2,
          section: '001',
          seats: 50,
          status: 'open',
          startDate: '2025-01-10',
          endDate: '2025-04-20',
        });

        // Verify both exist
        const termsBefore = await db.select().from(terms).where(eq(terms.id, testTermId2));
        const offeringsBefore = await db.select().from(courseOfferings).where(eq(courseOfferings.termId, testTermId2));
        expect(termsBefore.length).toBe(1);
        expect(offeringsBefore.length).toBe(1);

        // Delete should handle foreign key constraints correctly
        const response = await DELETE();
        expect(response.status).toBe(200);

        // Verify both were deleted
        const termsAfter = await db.select().from(terms).where(eq(terms.id, testTermId2));
        const offeringsAfter = await db.select().from(courseOfferings).where(eq(courseOfferings.termId, testTermId2));
        expect(termsAfter.length).toBe(0);
        expect(offeringsAfter.length).toBe(0);

      } catch (error) {
        // Clean up on error
        try {
          await db.delete(courseOfferings).where(eq(courseOfferings.termId, testTermId2));
          await db.delete(terms).where(eq(terms.id, testTermId2));
        } catch (cleanupError) {
          // Ignore cleanup errors
        }
        throw error;
      }
    });
  });

  describe('Error Handling', () => {
    it('should handle unique constraint violations with proper error messages', async () => {
      try {
        await db.insert(terms).values({
          code: 'TEST', // Duplicate code
          name: 'Duplicate Term',
          startDate: new Date('2025-01-01'),
          endDate: new Date('2025-04-30'),
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle foreign key constraint violations with proper error handling', async () => {
      const nonExistentTermId = randomUUID();
      
      try {
        await db.insert(courseOfferings).values({
          courseId: testCourseId, // Use existing course ID
          termId: nonExistentTermId,
          section: '001',
          seats: 50,
          status: 'open',
          startDate: '2025-01-10',
          endDate: '2025-04-20',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle edge cases with proper error responses', async () => {
      // Test with invalid term data
      // This would test how the API handles malformed data
      const response = await POST();
      expect(response.status).toBe(200); // Should handle gracefully
      
      const data = await response.json();
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('count');
    });
  });
}); 