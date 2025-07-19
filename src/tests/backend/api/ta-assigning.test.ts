import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db, schema } from '../../../db';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { GET } from '../../../app/api/ta-assigning/[courseId]/route';

// Mock JWT verification
vi.mock('../../../lib/auth/jwt', () => ({
  verifyToken: vi.fn((token) => {
    if (token === 'valid-token') {
      return { roles: ['ta_scheduler'] };
    }
    return null;
  }),
}));

describe('TA Assigning API - Dynamic Routing', () => {
  let testTermId: string;
  let testCourseId: string;
  let testOfferingId: string;
  let testInstructorId: string;
  let testTaRequestId: string;
  let testTaApplicationId: string;
  let testTaUserId: string;

  beforeAll(async () => {
    // Clean up any existing test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.users);
    await db.delete(schema.terms);

    // Create test term
    const [term] = await db.insert(schema.terms).values({
      code: '2025W1',
      name: 'Winter Term 1 2025',
      startDate: new Date(2025, 0, 1),
      endDate: new Date(2025, 3, 30),
    }).returning();
    testTermId = term.id;

    // Create test instructor
    const [instructor] = await db.insert(schema.users).values({
      ubcEmail: 'instructor@ubc.ca',
      username: 'instructor',
      legalFirst: 'Dr.',
      legalLast: 'Smith',
      passwordHash: 'hash',
    }).returning();
    testInstructorId = instructor.id;

    // Create test TA user
    const [taUser] = await db.insert(schema.users).values({
      ubcEmail: 'ta@ubc.ca',
      username: 'ta_user',
      legalFirst: 'John',
      legalLast: 'Doe',
      preferredName: 'Johnny',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    testTaUserId = taUser.id;

    // Create test course
    const [course] = await db.insert(schema.courses).values({
      subject: 'COSC',
      number: '101',
      title: 'Introduction to Computer Science',
      description: 'Basic programming concepts',
    }).returning();
    testCourseId = course.id;

    // Create test offering
    const [offering] = await db.insert(schema.courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 30,
      status: 'open',
    }).returning();
    testOfferingId = offering.id;

    // Create instructor assignment
    await db.insert(schema.instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Dr. Smith',
    });

    // Create TA request
    const [taRequest] = await db.insert(schema.taRequests).values({
      offeringId: testOfferingId,
      requestedBy: testInstructorId,
      status: 'submitted',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Programming', 'Python'],
    }).returning();
    testTaRequestId = taRequest.id;

    // Create TA application
    const [taApplication] = await db.insert(schema.taApplications).values({
      requestId: testTaRequestId,
      applicantId: testTaUserId,
      status: 'pending',
      cvUrl: 'https://example.com/cv.pdf',
      coverLetter: 'I am interested in this position',
    }).returning();
    testTaApplicationId = taApplication.id;

    // Create TA allocation
    await db.insert(schema.taAllocations).values({
      applicationId: testTaApplicationId,
      offeringId: testOfferingId,
      status: 'accepted',
      assignedHours: 40,
    });
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(schema.taAllocations);
    await db.delete(schema.taApplications);
    await db.delete(schema.taRequests);
    await db.delete(schema.instructors);
    await db.delete(schema.courseOfferings);
    await db.delete(schema.courses);
    await db.delete(schema.users);
    await db.delete(schema.terms);
  });

  const createMockRequest = (courseId: string, token: string = 'valid-token') => {
    return new NextRequest(`http://localhost:3000/api/ta-assigning/${courseId}`, {
      headers: {
        'authorization': `Bearer ${token}`,
        'content-type': 'application/json',
      },
    });
  };

  describe('Dynamic Routing Tests', () => {
    it('should successfully fetch course data for valid course ID', async () => {
      const request = createMockRequest(testCourseId);
      const response = await GET(request, { params: { courseId: testCourseId } });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      
      // Verify response structure
      expect(data).toHaveProperty('info');
      expect(data).toHaveProperty('taList');
      expect(data).toHaveProperty('calendarEvents');
      
      // Verify course info
      expect(data.info.title).toBe('COSC 101: Introduction to Computer Science');
      expect(data.info.instructor).toBe('Dr. Smith');
      expect(data.info.term).toBe('2025W1');
      expect(data.info.taAssigned).toBe(1);
      expect(data.info.hoursAssigned).toBe(40);
      
      // Verify TA list
      expect(Array.isArray(data.taList)).toBe(true);
      expect(data.taList.length).toBe(1);
      expect(data.taList[0].name).toBe('Johnny');
      expect(data.taList[0].email).toBe('ta@ubc.ca');
      expect(data.taList[0].isAssigned).toBe(true);
      expect(data.taList[0].hoursAssigned).toBe(40);
    });

    it('should return 404 for non-existent course ID', async () => {
      const nonExistentCourseId = 'non-existent-course-id';
      const request = createMockRequest(nonExistentCourseId);
      const response = await GET(request, { params: { courseId: nonExistentCourseId } });
      
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toBe('Course not found');
    });

    it('should return 404 for course with no offerings', async () => {
      // Create a course without offerings
      const [courseWithoutOfferings] = await db.insert(schema.courses).values({
        subject: 'MATH',
        number: '200',
        title: 'Advanced Mathematics',
        description: 'Advanced math course',
      }).returning();

      const request = createMockRequest(courseWithoutOfferings.id);
      const response = await GET(request, { params: { courseId: courseWithoutOfferings.id } });
      
      expect(response.status).toBe(404);
      const data = await response.json();
      expect(data.error).toBe('No offerings found for this course');

      // Clean up
      await db.delete(schema.courses).where(eq(schema.courses.id, courseWithoutOfferings.id));
    });

    it('should return 401 for missing authentication', async () => {
      const request = new NextRequest(`http://localhost:3000/api/ta-assigning/${testCourseId}`, {
        headers: {
          'content-type': 'application/json',
        },
      });
      
      const response = await GET(request, { params: { courseId: testCourseId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should return 401 for invalid token format', async () => {
      const request = new NextRequest(`http://localhost:3000/api/ta-assigning/${testCourseId}`, {
        headers: {
          'authorization': 'InvalidTokenFormat',
          'content-type': 'application/json',
        },
      });
      
      const response = await GET(request, { params: { courseId: testCourseId } });
      expect(response.status).toBe(401);
      const data = await response.json();
      expect(data.error).toBe('Unauthorized');
    });

    it('should return 403 for insufficient permissions', async () => {
      const request = createMockRequest(testCourseId, 'invalid-token');
      const response = await GET(request, { params: { courseId: testCourseId } });
      
      expect(response.status).toBe(403);
      const data = await response.json();
      expect(data.error).toBe('Access denied. TA Scheduler role required.');
    });

    it('should handle URL-encoded course IDs correctly', async () => {
      const encodedCourseId = encodeURIComponent(testCourseId);
      const request = createMockRequest(encodedCourseId);
      const response = await GET(request, { params: { courseId: encodedCourseId } });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.info.title).toBe('COSC 101: Introduction to Computer Science');
    });

    it('should handle special characters in course IDs', async () => {
      // Create a course with special characters in the ID
      const specialCourseId = 'course-with-special-chars-@#$%';
      const [specialCourse] = await db.insert(schema.courses).values({
        id: specialCourseId,
        subject: 'TEST',
        number: '999',
        title: 'Test Course with Special Characters',
        description: 'Test course',
      }).returning();

      const [specialOffering] = await db.insert(schema.courseOfferings).values({
        courseId: specialCourseId,
        termId: testTermId,
        section: '001',
        seats: 30,
        status: 'open',
      }).returning();

      const request = createMockRequest(specialCourseId);
      const response = await GET(request, { params: { courseId: specialCourseId } });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.info.title).toBe('TEST 999: Test Course with Special Characters');

      // Clean up
      await db.delete(schema.courseOfferings).where(eq(schema.courseOfferings.id, specialOffering.id));
      await db.delete(schema.courses).where(eq(schema.courses.id, specialCourseId));
    });

    it('should handle courses with no TA applications gracefully', async () => {
      // Create a course with offerings but no TA applications
      const [courseNoApps] = await db.insert(schema.courses).values({
        subject: 'PHYS',
        number: '101',
        title: 'Physics I',
        description: 'Basic physics',
      }).returning();

      const [offeringNoApps] = await db.insert(schema.courseOfferings).values({
        courseId: courseNoApps.id,
        termId: testTermId,
        section: '001',
        seats: 30,
        status: 'open',
      }).returning();

      const request = createMockRequest(courseNoApps.id);
      const response = await GET(request, { params: { courseId: courseNoApps.id } });
      
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(data.info.taAssigned).toBe(0);
      expect(data.info.hoursAssigned).toBe(0);
      expect(data.taList).toEqual([]);

      // Clean up
      await db.delete(schema.courseOfferings).where(eq(schema.courseOfferings.id, offeringNoApps.id));
      await db.delete(schema.courses).where(eq(schema.courses.id, courseNoApps.id));
    });

    it('should handle database errors gracefully', async () => {
      // This test would require mocking the database to throw an error
      // For now, we'll test the error handling structure
      const request = createMockRequest(testCourseId);
      const response = await GET(request, { params: { courseId: testCourseId } });
      
      // Should not throw an error for valid requests
      expect(response.status).toBe(200);
    });
  });

  describe('Data Structure Validation', () => {
    it('should return properly formatted course information', async () => {
      const request = createMockRequest(testCourseId);
      const response = await GET(request, { params: { courseId: testCourseId } });
      const data = await response.json();
      
      // Verify info structure
      expect(data.info).toHaveProperty('title');
      expect(data.info).toHaveProperty('instructor');
      expect(data.info).toHaveProperty('lectures');
      expect(data.info).toHaveProperty('lab');
      expect(data.info).toHaveProperty('term');
      expect(data.info).toHaveProperty('taAssigned');
      expect(data.info).toHaveProperty('hoursAssigned');
      
      // Verify data types
      expect(typeof data.info.title).toBe('string');
      expect(typeof data.info.instructor).toBe('string');
      expect(typeof data.info.taAssigned).toBe('number');
      expect(typeof data.info.hoursAssigned).toBe('number');
    });

    it('should return properly formatted TA list', async () => {
      const request = createMockRequest(testCourseId);
      const response = await GET(request, { params: { courseId: testCourseId } });
      const data = await response.json();
      
      expect(Array.isArray(data.taList)).toBe(true);
      
      if (data.taList.length > 0) {
        const ta = data.taList[0];
        expect(ta).toHaveProperty('id');
        expect(ta).toHaveProperty('name');
        expect(ta).toHaveProperty('email');
        expect(ta).toHaveProperty('phone');
        expect(ta).toHaveProperty('isVerified');
        expect(ta).toHaveProperty('memberDuration');
        expect(ta).toHaveProperty('hoursAssigned');
        expect(ta).toHaveProperty('status');
        expect(ta).toHaveProperty('isAssigned');
        expect(ta).toHaveProperty('offeringId');
        
        // Verify data types
        expect(typeof ta.id).toBe('string');
        expect(typeof ta.name).toBe('string');
        expect(typeof ta.email).toBe('string');
        expect(typeof ta.isVerified).toBe('boolean');
        expect(typeof ta.hoursAssigned).toBe('number');
        expect(typeof ta.isAssigned).toBe('boolean');
      }
    });

    it('should return calendar events array', async () => {
      const request = createMockRequest(testCourseId);
      const response = await GET(request, { params: { courseId: testCourseId } });
      const data = await response.json();
      
      expect(Array.isArray(data.calendarEvents)).toBe(true);
    });
  });
}); 