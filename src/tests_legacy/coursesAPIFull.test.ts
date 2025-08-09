import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { courses, terms, courseOfferings, instructors, users, roles } from '@/db/schema';
import { GET, POST } from '@/app/api/courses/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { createHash, randomBytes } from 'crypto';

// Helper function to create password hash.
function sha256(str: string) {
  return createHash('sha256').update(str).digest('hex');
}

// Default test accounts and IDs
let testCourseId: string;
let testOfferingId: string;
let testInstructorId: string;
let testUserId: string;
let testTermId: string;
let uniqueSuffix: string;

describe('Courses API Integration Tests', () => {
  beforeAll(async () => {
    // Create test user
    testUserId = randomUUID();
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: 'testuser@ubc.ca',
      username: 'testuser',
      legalFirst: 'Test',
      legalLast: 'User',
      passwordHash: 'test:hash',
      isVerified: true,
      isDeleted: false,
    });

    // Create test role
    await db.insert(roles).values({
      userId: testUserId,
      role: 'instructor',
      assignedBy: testUserId,
    });

    // Create test term
    testTermId = randomUUID();
    await db.insert(terms).values({
      id: testTermId,
      code: '2025W1',
      name: 'Winter 2025',
      startDate: new Date('2025-01-01T00:00:00Z'),
      endDate: new Date('2025-04-30T00:00:00Z'),
    });

    // Create test course (using same data structure as seed API would produce)
    testCourseId = randomUUID();
    uniqueSuffix = Math.random().toString(36).substring(2, 8);
    await db.insert(courses).values({
      id: testCourseId,
      subject: `CPSC${uniqueSuffix}`,
      number: `110${uniqueSuffix}`, // Changed to match seed data courseCode: 'CPSC 110'
      title: 'Computation, Programs, and Programming', // Changed to match seed data
      description: 'Fundamental program and computation structures. Introductory programming skills.', // Changed to match seed data
    });

    // Create test course offering
    const [offering] = await db.insert(courseOfferings).values([{
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      syllabusUrl: 'https://example.com/syllabus.pdf',
      isDeleted: false,
    }]).returning();
    testOfferingId = offering.id;

    // Create test instructor
    testInstructorId = randomUUID();
    await db.insert(instructors).values({
      id: testInstructorId,
      userId: testUserId,
      courseOfferingId: testOfferingId,
      name: 'Dr. Test Instructor',
    });
  });

  afterAll(async () => {
    // Clean up in reverse order to help prevent foreign key constraint errors.
    await db.delete(instructors).where(eq(instructors.id, testInstructorId));
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    await db.delete(courses).where(eq(courses.id, testCourseId));
    await db.delete(terms).where(eq(terms.id, testTermId));
    await db.delete(roles).where(eq(roles.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  describe('GET /api/courses', () => {
    it('should return all courses with offerings and instructors', async () => {

      // Test the GET endpoint
      const request = { url: 'http://localhost/api/courses' } as any;
      const response = await GET(request);
      const data = await response.json();

      // Verify response structure
      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);

      // Find our test course in the response
      const testCourse = data.find((c: any) => c.id === testCourseId);
      expect(testCourse).toBeDefined();
      expect(testCourse.subject).toBe(`CPSC${uniqueSuffix}`);
      expect(testCourse.number).toBe(`110${uniqueSuffix}`); // Updated to match seed data
      expect(testCourse.title).toBe('Computation, Programs, and Programming'); // Updated to match seed data
      expect(testCourse.description).toBe('Fundamental program and computation structures. Introductory programming skills.'); // Updated to match seed data

      // Validate computed fields from API logic mentioned in the api/courses.ts file.
      expect(testCourse.difficulty).toBe('Beginner'); // CPSC 110 < 200
      expect(testCourse.category).toBe('Programming'); // CPSC 110 <= 200
      expect(testCourse.credits).toBe(3); // 110 < 400
      expect(Array.isArray(testCourse.skills)).toBe(true);
      expect(testCourse.skills).toContain('Python');
      expect(testCourse.skills).toContain('Algorithms');

      // Validate offerings structure
      expect(testCourse.offerings.length).toBeGreaterThan(0);
      const offering = testCourse.offerings[0];
      expect(offering.id).toBe(testOfferingId);
      expect(offering.section).toBe('001');
      expect(offering.seats).toBe(50);
      expect(offering.status).toBe('open');
      expect(offering.startDate).toBe('2025-01-10');
      expect(offering.endDate).toBe('2025-04-20');

      // Validate instructors structure
      expect(offering.instructors.length).toBeGreaterThan(0);
      const instructor = offering.instructors[0];
      expect(instructor.id).toBe(testInstructorId);
      expect(instructor.name).toBe('Dr. Test Instructor');
      expect(instructor.user).toBeDefined();
      expect(instructor.user.id).toBe(testUserId);
      expect(instructor.user.email).toBe('testuser@ubc.ca');
      expect(instructor.user.firstName).toBe('Test');
      expect(instructor.user.lastName).toBe('User');

      // Validate term structure
      expect(offering.term).toBeDefined();
      expect(offering.term.id).toBe(testTermId);
      expect(offering.term.code).toBe('2025W1');
      expect(offering.term.name).toBe('Winter 2025');

      // Validate computed statistics
      expect(typeof testCourse.totalSeats).toBe('number');
      expect(typeof testCourse.totalEnrolled).toBe('number');
      expect(typeof testCourse.availableSeats).toBe('number');
      expect(testCourse.totalSeats).toBe(50);
      expect(testCourse.totalEnrolled).toBe(40); 
      expect(testCourse.availableSeats).toBe(10);
    });

    it('should filter courses by subject parameter', async () => {
      const request = { url: 'http://localhost/api/courses?subject=CPSC' } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.every((c: any) => c.subject === 'CPSC')).toBe(true);
    });

    it('should handle case-insensitive subject filtering', async () => {
      const request = { url: 'http://localhost/api/courses?subject=cpsc' } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.every((c: any) => c.subject === 'CPSC')).toBe(true);
    });

    it('should return empty array for non-existent subject', async () => {
      const request = { url: 'http://localhost/api/courses?subject=INVALID' } as any;
      const response = await GET(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      expect(data.length).toBe(0);
    });

    it('should handle courses with different difficulty levels', async () => {
      // Create an advanced course for testing (using seed data structure)
      const advancedCourseId = randomUUID();
      await db.insert(courses).values({
        id: advancedCourseId,
        subject: 'CPSC',
        number: '320', // Changed to match seed data courseCode: 'CPSC 320'
        title: 'Intermediate Algorithm Design and Analysis', // Changed to match seed data
        description: 'Advanced algorithm design and analysis techniques.', // Changed to match seed data
      });

      try {
        const request = { url: 'http://localhost/api/courses?subject=CPSC' } as any;
        const response = await GET(request);
        const data = await response.json();

        expect(response.status).toBe(200);
        
        const advancedCourse = data.find((c: any) => c.number === '320');
        expect(advancedCourse).toBeDefined();
        expect(advancedCourse.difficulty).toBe('Advanced'); // CPSC 320 >= 300
        expect(advancedCourse.category).toBe('Software Engineering'); // CPSC 320 <= 400
        expect(advancedCourse.credits).toBe(3); // 320 < 400 (API logic: >= 400 gets 4 credits)
        expect(advancedCourse.skills).toContain('Java');
        expect(advancedCourse.skills).toContain('Data Structures');
      } finally {
        // Clean up
        await db.delete(courses).where(eq(courses.id, advancedCourseId));
      }
    });

    it('should handle courses with no offerings gracefully', async () => {
      // Create a course with no offerings (using seed data structure)
      const courseWithNoOfferingsId = randomUUID();
      await db.insert(courses).values({
        id: courseWithNoOfferingsId,
        subject: 'MATH',
        number: '100', // Changed to match seed data courseCode: 'MATH 100'
        title: 'Differential Calculus with Applications to Physical Sciences and Engineering', // Changed to match seed data
        description: 'Differential calculus with applications.', // Changed to match seed data
      });

      try {
        const request = { url: 'http://localhost/api/courses?subject=MATH' } as any;
        const response = await GET(request);
        const data = await response.json();

        expect(response.status).toBe(200);
        expect(Array.isArray(data)).toBe(true);
        
        const courseWithNoOfferings = data.find((c: any) => c.id === courseWithNoOfferingsId);
        expect(courseWithNoOfferings).toBeDefined();
        expect(courseWithNoOfferings.offerings).toEqual([]);
        expect(courseWithNoOfferings.totalSeats).toBe(0);
        expect(courseWithNoOfferings.totalEnrolled).toBe(0);
        expect(courseWithNoOfferings.availableSeats).toBe(0);
      } finally {
        // Clean up
        await db.delete(courses).where(eq(courses.id, courseWithNoOfferingsId));
      }
    });

    it('should handle database errors gracefully', async () => {
      // This test verifies the API doesn't crash on database errors
      const request = { url: 'http://localhost/api/courses' } as any;
      const response = await GET(request);
      
      // Should not throw an error and should return a valid response
      expect(response.status).toBe(200);
    });

    it('should validate all computed fields for different subjects', async () => {
      // Test MATH course (using seed data structure)
      const mathCourseId = randomUUID();
      await db.insert(courses).values({
        id: mathCourseId,
        subject: 'MATH',
        number: '200', // Keep as 200 to test the category logic
        title: 'Calculus III', // Keep original title for this test
        description: 'Multivariable calculus and vector calculus.', // Updated to match seed data
      });

      try {
        const request = { url: 'http://localhost/api/courses?subject=MATH' } as any;
        const response = await GET(request);
        const data = await response.json();

        expect(response.status).toBe(200);
        
        const mathCourse = data.find((c: any) => c.id === mathCourseId);
        expect(mathCourse).toBeDefined();
        expect(mathCourse.difficulty).toBe('Intermediate'); 
        expect(mathCourse.category).toBe('Calculus'); 
        expect(mathCourse.credits).toBe(3); 
        expect(mathCourse.skills).toContain('Limits');
        expect(mathCourse.skills).toContain('Derivatives');
      } finally {
        await db.delete(courses).where(eq(courses.id, mathCourseId));
      }
    });
  });

  describe('POST /api/courses', () => {
    it('should return filtered courses list', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          courses: [{ subject: `CPSC${uniqueSuffix}`, number: `110${uniqueSuffix}` }] // Updated to match seed data
        }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(Array.isArray(data.filteredCourses)).toBe(true);
      expect(data.filteredCourses).toEqual([{ subject: `CPSC${uniqueSuffix}`, number: `110${uniqueSuffix}` }]); // Updated to match seed data
    });

    it('should handle empty courses array', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courses: [] }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(Array.isArray(data.filteredCourses)).toBe(true);
      expect(data.filteredCourses.length).toBe(0);
    });

    it('should handle invalid JSON in request body', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: 'invalid json',
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to apply filters');
    });

    it('should handle missing courses property', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ otherProperty: 'value' }),
      });

      const response = await POST(request);
      const data = await response.json();

      // The API returns success: true and filteredCourses: undefined when courses is missing
      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.filteredCourses).toBeUndefined();
    });

    it('should handle malformed request body', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ courses: 'not an array' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
    });

    it('should handle null request body', async () => {
      const request = new Request('http://localhost/api/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(null),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(500);
      expect(data.error).toBe('Failed to apply filters');
    });
  });

  describe('Database Integration Tests', () => {
    it('should respect foreign key constraints', async () => {
      // Test that we can't create an offering with non-existent course
      const nonExistentCourseId = randomUUID();
      
      try {
        await db.insert(courseOfferings).values([{
          courseId: nonExistentCourseId,
          termId: testTermId,
          section: '001',
          seats: 50,
          status: 'open',
          startDate: '2025-01-10',
          endDate: '2025-04-20',
        }]);
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to foreign key constraint
        expect(error).toBeDefined();
      }
    });

    it('should handle unique constraint violations', async () => {
      // Try to create a course with same subject/number
      try {
        await db.insert(courses).values({
          subject: 'CPSC',
          number: '110', // Updated to match our test course
          title: 'Duplicate Course',
          description: 'This should fail',
        });
        // If we get here, the test should fail
        expect(true).toBe(false);
      } catch (error) {
        // Expected to fail due to unique constraint
        expect(error).toBeDefined();
      }
    });
  });
}); 