import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db/db';
import { courses } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { PUT, DELETE } from '@/app/api/admin/courses/[id]/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let superAdminToken: string;
let schedulerToken: string;
let userToken: string;
let adminUserId: string;

// Test data cleanup tracking
const testDataIds = {
  courses: [] as string[],
  users: [] as string[],
  roles: [] as string[]
};

// Helper function to generate unique test data
const generateUniqueTestData = (prefix: string) => {
  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return {
    email: `${prefix}.${uniqueSuffix}@ubc.ca`,
    username: `${prefix}${uniqueSuffix}`,
    firstName: `${prefix}First`,
    lastName: `${prefix}Last`
  };
};

// Helper function to generate unique course data
const generateUniqueCourseData = () => {
  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return {
    subject: `TEST${uniqueSuffix}`,
    number: `${Math.floor(Math.random() * 999) + 100}`,
    title: `Test Course ${uniqueSuffix}`,
    description: `Test description ${uniqueSuffix}`
  };
};

// Helper function to clean up test data
const cleanupTestData = async () => {
  try {
    // Clean up courses
    for (const courseId of testDataIds.courses) {
      await db.delete(courses).where(eq(courses.id, courseId));
    }
    // Clean up roles first (respecting foreign keys)
    for (const userId of testDataIds.users) {
      await db.delete(roles).where(eq(roles.userId, userId));
    }
    // Clean up users
    for (const userId of testDataIds.users) {
      await db.delete(users).where(eq(users.id, userId));
    }
    testDataIds.courses = [];
    testDataIds.users = [];
    testDataIds.roles = [];
  } catch (error) {
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (
  method: 'PUT' | 'DELETE',
  body?: any,
  token: string = adminToken,
  courseId?: string
) => {
  const url = `http://localhost:3000/api/admin/courses/${courseId || 'test-id'}`;
  
  return new NextRequest(url, {
    method,
    headers: {
      'authorization': token ? `Bearer ${token}` : '',
      'content-type': 'application/json',
    },
    body: body ? JSON.stringify(body) : undefined,
  });
};

describe('Admin Courses [id] API', () => {
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create test admin user for authentication with unique data
    const adminData = generateUniqueTestData('admin');
    const [adminUser] = await db.insert(users).values({
      ubcEmail: adminData.email,
      username: adminData.username,
      legalFirst: adminData.firstName,
      legalLast: adminData.lastName,
      passwordHash: 'hash',
      isVerified: true,
    }).returning();

    adminUserId = adminUser.id;
    testDataIds.users.push(adminUserId);

    // Create admin role for the test user
    await db.insert(roles).values({
      userId: adminUser.id,
      role: 'admin',
      assignedBy: adminUser.id,
    });

    // Generate test tokens
    adminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['admin'],
      rememberMe: false
    }, false);
    superAdminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['super_admin'],
      rememberMe: false
    }, false);
    schedulerToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['ta_scheduler'],
      rememberMe: false
    }, false);
    userToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['student'],
      rememberMe: false
    }, false);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('PUT /api/admin/courses/[id]', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('PUT', {
          subject: 'CPSC',
          number: '110',
          title: 'Updated Course',
          description: 'Updated description'
        }, '', testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it('should return 401 for non-authorized users', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('PUT', {
          subject: 'CPSC',
          number: '110',
          title: 'Updated Course',
          description: 'Updated description'
        }, userToken, testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const updateData = generateUniqueCourseData();
        const request = createMockRequest('PUT', updateData, token, testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.id).toBe(testCourse.id);
      });
    });

    describe('Validation', () => {
      it('should return 400 for missing required fields', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('PUT', {
          subject: 'CPSC',
          // Missing number, title, description
        }, adminToken, testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBeDefined();
      });

      it('should return 400 for negative course number', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('PUT', {
          subject: 'CPSC',
          number: '-110',
          title: 'Invalid Course',
          description: 'Invalid description'
        }, adminToken, testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(400);
        const data = await response.json();
        expect(data.error).toBeDefined();
      });
    });

    describe('Business Logic', () => {
      it('should successfully update a course', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const updateData = generateUniqueCourseData();
        const request = createMockRequest('PUT', updateData, adminToken, testCourse.id);
        const response = await PUT(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.id).toBe(testCourse.id);
        expect(data.subject).toBe(updateData.subject);
        expect(data.number).toBe(updateData.number);
        expect(data.title).toBe(updateData.title);
        expect(data.description).toBe(updateData.description);
      });

      it('should return 404 for non-existent course', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const courseData = generateUniqueCourseData();
        const request = createMockRequest('PUT', courseData, adminToken, nonExistentId);
        
        const response = await PUT(request, { params: { id: nonExistentId } });
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('Course not found');
      });
    });
  });

  describe('DELETE /api/admin/courses/[id]', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('DELETE', undefined, '', testCourse.id);
        const response = await DELETE(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it('should return 401 for non-authorized users', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);

        const request = createMockRequest('DELETE', undefined, userToken, testCourse.id);
        const response = await DELETE(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);
        
        const request = createMockRequest('DELETE', undefined, token, testCourse.id);
        const response = await DELETE(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.id).toBe(testCourse.id);
      });
    });

    describe('Business Logic', () => {
      it('should successfully delete a course', async () => {
        // Create a test course for this test
        const courseData = generateUniqueCourseData();
        const [testCourse] = await db.insert(courses).values(courseData).returning();
        testDataIds.courses.push(testCourse.id);
        
        const request = createMockRequest('DELETE', undefined, adminToken, testCourse.id);
        const response = await DELETE(request, { params: { id: testCourse.id } });
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(data.id).toBe(testCourse.id);
      });

      it('should return 404 for non-existent course', async () => {
        const nonExistentId = '00000000-0000-0000-0000-000000000000';
        const request = createMockRequest('DELETE', undefined, adminToken, nonExistentId);
        
        const response = await DELETE(request, { params: { id: nonExistentId } });
        
        expect(response.status).toBe(404);
        const data = await response.json();
        expect(data.error).toBe('Course not found');
      });
    });
  });
});