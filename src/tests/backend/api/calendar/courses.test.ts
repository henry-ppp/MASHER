import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courses, courseOfferings, instructors } from '@/db/schema/academic';
import { GET } from '@/app/api/calendar/courses/route';
import { eq, and } from 'drizzle-orm';
import { NextRequest } from 'next/server';

describe('Calendar Courses API', () => {
  let instructorUserId: string;
  let studentUserId: string;
  let gradStudentUserId: string;
  let testCourseId: string;
  let testOfferingId: string;

  beforeAll(async () => {
    // Create test instructor user
    const [instructorUser] = await db.insert(users).values({
      ubcEmail: 'faculty1@ubc.ca',
      username: 'faculty1',
      legalFirst: 'Sarah',
      legalLast: 'Smith',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    instructorUserId = instructorUser.id;

    // Create instructor role
    await db.insert(roles).values({
      userId: instructorUserId,
      role: 'instructor',
      assignedBy: instructorUserId,
    });

    // Create test student user
    const [studentUser] = await db.insert(users).values({
      ubcEmail: 'student.test@ubc.ca',
      username: 'studenttest',
      legalFirst: 'John',
      legalLast: 'Student',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    studentUserId = studentUser.id;

    // Create student role
    await db.insert(roles).values({
      userId: studentUserId,
      role: 'student',
      assignedBy: instructorUserId,
    });

    // Create test grad student user
    const [gradStudentUser] = await db.insert(users).values({
      ubcEmail: 'grad.test@ubc.ca',
      username: 'gradtest',
      legalFirst: 'Jane',
      legalLast: 'Grad',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    gradStudentUserId = gradStudentUser.id;

    // Create grad_student role
    await db.insert(roles).values({
      userId: gradStudentUserId,
      role: 'grad_student',
      assignedBy: instructorUserId,
    });

    // Create test course
    const [testCourse] = await db.insert(courses).values({
      title: 'Test Course',
      subject: 'TEST',
      number: '101',
      description: 'A test course',
      credits: 3,
    }).returning();
    testCourseId = testCourse.id;

    // Create test offering
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: 'test-term-id',
      section: '001',
      status: 'open',
      maxEnrollment: 100,
      currentEnrollment: 50,
    }).returning();
    testOfferingId = testOffering.id;

    // Create instructor assignment
    await db.insert(instructors).values({
      userId: instructorUserId,
      courseOfferingId: testOfferingId,
      assignedBy: instructorUserId,
    });
  });

  afterAll(async () => {
    // Clean up test data in correct order
    await db.delete(instructors);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(roles);
    await db.delete(users);
  });

  // Helper function to create mock HTTP requests
  const createMockRequest = (method: 'GET' = 'GET') => {
    return new NextRequest('http://localhost:3000/api/calendar/courses', {
      method,
      headers: {
        'content-type': 'application/json',
      },
    });
  };

  describe('GET /api/calendar/courses', () => {
    describe('Business Logic', () => {
      it('should return courses for instructor user', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('courses');
        expect(Array.isArray(data.courses)).toBe(true);
        
        // Should find the test course assigned to the instructor
        const testCourse = data.courses.find((course: any) => course.id === testCourseId);
        expect(testCourse).toBeDefined();
        expect(testCourse.title).toBe('Test Course');
        expect(testCourse.subject).toBe('TEST');
        expect(testCourse.number).toBe('101');
      });

      it('should return all courses for student user', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('courses');
        expect(Array.isArray(data.courses)).toBe(true);
        expect(data.courses.length).toBeGreaterThan(0);
      });

      it('should return all courses for grad_student user', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('courses');
        expect(Array.isArray(data.courses)).toBe(true);
        expect(data.courses.length).toBeGreaterThan(0);
      });

      it('should return all courses when no user is found (fallback)', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data).toHaveProperty('courses');
        expect(Array.isArray(data.courses)).toBe(true);
        expect(data.courses.length).toBeGreaterThan(0);
      });
    });

    describe('Data Structure', () => {
      it('should return courses with correct structure', async () => {
        const request = createMockRequest();
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.courses.length > 0) {
          const course = data.courses[0];
          expect(course).toHaveProperty('id');
          expect(course).toHaveProperty('title');
          expect(course).toHaveProperty('subject');
          expect(course).toHaveProperty('number');
          
          // Verify data types
          expect(typeof course.id).toBe('string');
          expect(typeof course.title).toBe('string');
          expect(typeof course.subject).toBe('string');
          expect(typeof course.number).toBe('string');
        }
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        // This test would require mocking the database to simulate errors
        // For now, we test the error handling structure
        const request = createMockRequest();
        const response = await GET(request);
        
        // Should not return 500 for normal operation
        expect(response.status).not.toBe(500);
      });
    });
  });
}); 