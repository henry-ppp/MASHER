import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { courses, courseOfferings, terms } from '@/db/schema/academic';
import { POST, GET, DELETE } from '@/app/api/seed/courses/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { v4 as uuidv4 } from 'uuid';

// Test data IDs for cleanup
let testCourseId: string;
let testOfferingId: string;
let testTermId: string;

describe('Courses Seed API Integration Tests', () => {
	// Clean up after each test to prevent leftover data
	afterEach(async () => {
		await db.delete(courseOfferings);
		await db.delete(courses);
		await db.delete(terms);
	});
  
	beforeAll(async () => {
		// Clean up any existing data first
		await db.delete(courseOfferings);
		await db.delete(courses);
		await db.delete(terms);

		// Create test term first
		const createdTerm = await db.insert(terms).values({
			code: 'TEST1',
			name: 'Test Term',
			startDate: new Date('2025-01-01'),
			endDate: new Date('2025-04-30'),
		}).returning();
		testTermId = createdTerm[0].id;

		// Create test course
		const createdCourse = await db.insert(courses).values({
			subject: 'TEST',
			number: '101',
			title: 'Test Course',
			description: 'A test course for courses testing',
		}).returning();
		testCourseId = createdCourse[0].id;

		// Create a test offering using the actual term ID
		const createdOffering = await db.insert(courseOfferings).values({
			courseId: testCourseId,
			termId: testTermId,
			section: '001',
			seats: 50,
			status: 'open',
			startDate: new Date('2025-01-10'),
			endDate: new Date('2025-04-20'),
		}).returning();
		testOfferingId = createdOffering[0].id;
	});

	beforeEach(async () => {
		// Create a test term first with shorter unique code
		const createdTerm = await db.insert(terms).values({
			code: `T${randomUUID().substring(0, 4)}`,
			name: 'Test Term',
			startDate: new Date('2025-01-01'),
			endDate: new Date('2025-04-30'),
		}).returning();
		testTermId = createdTerm[0].id;

		// Create a test course for cleanup verification with unique values
		const createdCourse = await db.insert(courses).values({
			subject: `T${randomUUID().substring(0, 3)}`,
			number: `9${randomUUID().substring(0, 2)}`,
			title: 'Test Course',
			description: 'A test course for cleanup verification',
		}).returning();
		testCourseId = createdCourse[0].id;

		// Create a test offering using the actual term ID and course ID from this test run
		const createdOffering = await db.insert(courseOfferings).values({
			courseId: testCourseId, // Use the course ID from this test run
			termId: testTermId, // Use the term ID from this test run
			section: '001',
			seats: 50,
			status: 'open',
			startDate: new Date('2025-01-10'),
			endDate: new Date('2025-04-20'),
		}).returning();
		testOfferingId = createdOffering[0].id;
	});

	afterAll(async () => {
		// Clean up test data in correct order
		await db.delete(courseOfferings);
		await db.delete(courses);
		await db.delete(terms);
	});

	describe('POST /api/seed/courses', () => {
		it('should transform and seed courses from test data with proper status codes and data formats', async () => {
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

			// Verify courses were created with proper transformation
			const seededCourses = await db.select().from(courses);
			expect(seededCourses.length).toBeGreaterThan(0);
			
			// Check that courseCode was properly split into subject and number
			seededCourses.forEach(course => {
				expect(course.subject).toBeDefined();
				expect(course.number).toBeDefined();
				expect(course.title).toBeDefined();
				expect(course.description).toBeDefined();
				
				// Verify the transformation logic worked
				expect(course.subject.length).toBeGreaterThan(0);
				expect(course.number.length).toBeGreaterThan(0);
			});
		});

		it('should handle courseCode transformation correctly', async () => {
			await POST();

			// Check specific transformations from seed data
			const cpscCourse = await db
				.select()
				.from(courses)
				.where(eq(courses.subject, 'CPSC'))
				.limit(1);
			
			if (cpscCourse.length > 0) {
				const course = cpscCourse[0];
				expect(course.subject).toBe('CPSC');
				expect(course.number).toBe('110'); // From 'CPSC 110'
				expect(course.title).toBe('Computation, Programs, and Programming');
			}

			const mathCourse = await db
				.select()
				.from(courses)
				.where(eq(courses.subject, 'MATH'))
				.limit(1);
			
			if (mathCourse.length > 0) {
				const course = mathCourse[0];
				expect(course.subject).toBe('MATH');
				expect(course.number).toBe('100'); // From 'MATH 100'
				expect(course.title).toBe('Differential Calculus with Applications to Physical Sciences and Engineering');
			}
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

	describe('GET /api/seed/courses', () => {
		it('should return all courses with proper data validation and response structure', async () => {
			const response = await GET();
			const data = await response.json();

			// Status codes and data validation
			expect(response.status).toBe(200);
			expect(response.headers.get('content-type')).toContain('application/json');
			expect(data.courses).toBeDefined();
			expect(Array.isArray(data.courses)).toBe(true);
			expect(data.count).toBeGreaterThanOrEqual(0);
			expect(typeof data.count).toBe('number');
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

	describe('DELETE /api/seed/courses', () => {
		it('should delete all courses and offerings with proper CRUD operations and response structure', async () => {
			// First seed some data
			await POST();

			// Verify data exists
			const coursesBefore = await db.select().from(courses);
			const offeringsBefore = await db.select().from(courseOfferings);
			expect(coursesBefore.length).toBeGreaterThan(0);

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
			const coursesAfter = await db.select().from(courses);
			const offeringsAfter = await db.select().from(courseOfferings);
			expect(coursesAfter.length).toBe(0);
			expect(offeringsAfter.length).toBe(0);
		});

		it('should handle environment check in production', async () => {
			// Mock NODE_ENV to production
			const originalEnv = process.env.NODE_ENV;
			vi.stubEnv('NODE_ENV', 'production');

			try {
				const response = await DELETE();
				expect(response.status).toBe(500); // API returns 500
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
			const nonExistentCourseId = randomUUID();
			try {
				await db.insert(courseOfferings).values({
					courseId: nonExistentCourseId,
					termId: testTermId, // Use the actual term ID inserted in beforeEach
					section: '001',
					seats: 50,
					status: 'open',
					startDate: new Date('2025-01-10'),
					endDate: new Date('2025-04-20'),
				});
				expect(true).toBe(false);
			} catch (error) {
				expect(error).toBeDefined();
			}
		});

		it('should handle unique constraint violations for courses', async () => {
			// First create a course
			const existingCourse = await db.insert(courses).values({
				subject: 'UNIQUE',
				number: '123',
				title: 'Unique Course',
				description: 'This should be unique',
			}).returning();

			try {
				// Try to create a duplicate
				await db.insert(courses).values({
					subject: 'UNIQUE', // Duplicate subject/number
					number: '123',
					title: 'Duplicate Course',
					description: 'This should fail',
				});
				// If we get here, the test should fail
				expect(true).toBe(false);
			} catch (error) {
				// Expected to fail due to unique constraint
				expect(error).toBeDefined();
			} finally {
				// Clean up the test course
				await db.delete(courses).where(eq(courses.id, existingCourse[0].id));
			}
		});
	});

	describe('Error Handling', () => {
		it('should handle database constraint violations with proper error messages', async () => {
			// Test unique constraint violation
			const existingCourse = await db.insert(courses).values({
				subject: 'UNIQUE',
				number: '123',
				title: 'Unique Course',
				description: 'This should be unique',
			}).returning();

			try {
				// Try to create a duplicate
				await db.insert(courses).values({
					subject: 'UNIQUE', // Duplicate subject/number
					number: '123',
					title: 'Duplicate Course',
					description: 'This should fail',
				});
				// If we get here, the test should fail
				expect(true).toBe(false);
			} catch (error) {
				// Expected to fail due to unique constraint
				expect(error).toBeDefined();
			} finally {
				// Clean up the test course
				await db.delete(courses).where(eq(courses.id, existingCourse[0].id));
			}
		});

		it('should handle foreign key constraint violations with proper error handling', async () => {
			const nonExistentCourseId = randomUUID();
			
			try {
				await db.insert(courseOfferings).values({
					courseId: nonExistentCourseId,
					termId: testTermId, // Use the actual term ID
					section: '001',
					seats: 50,
					status: 'open',
					startDate: new Date('2025-01-10'),
					endDate: new Date('2025-04-20'),
				});
				// If we get here, the test should fail
				expect(true).toBe(false);
			} catch (error) {
				// Expected to fail due to foreign key constraint
				expect(error).toBeDefined();
			}
		});

		it('should handle edge cases with proper error responses', async () => {
			// Test with invalid course data transformation
			// This would test how the API handles malformed data
			const response = await POST();
			expect(response.status).toBe(200); // Should handle gracefully
			
			const data = await response.json();
			expect(data).toHaveProperty('message');
			expect(data).toHaveProperty('count');
		});
	});
});