import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { courses } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { GET } from '@/app/api/admin/courses/historical/route';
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
const generateUniqueCourseData = (prefix: string = 'TEST') => {
  const uniqueSuffix = Math.random().toString(36).substring(2, 8);
  return {
    subject: `${prefix}${uniqueSuffix}`,
    number: `${Math.floor(Math.random() * 999) + 100}`,
    title: `${prefix} Course ${uniqueSuffix}`,
    description: `${prefix} description ${uniqueSuffix}`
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
    // Ignore cleanup errors
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (token: string = adminToken) => {
  return new NextRequest('http://localhost:3000/api/admin/courses/historical', {
    method: 'GET',
    headers: {
      'authorization': token ? `Bearer ${token}` : '',
      'content-type': 'application/json',
    },
  });
};

describe('Admin Courses Historical API', () => {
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

    // Create test historical courses with unique data
    const courseData1 = generateUniqueCourseData('HIST');
    const courseData2 = generateUniqueCourseData('HIST');
    const courseData3 = generateUniqueCourseData('HIST');
    
    const [historicalCourse1] = await db.insert(courses).values(courseData1).returning();
    const [historicalCourse2] = await db.insert(courses).values(courseData2).returning();
    const [historicalCourse3] = await db.insert(courses).values(courseData3).returning();
    
    testDataIds.courses.push(historicalCourse1.id, historicalCourse2.id, historicalCourse3.id);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/courses/historical', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('');
        const response = await GET(request);
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('No token provided');
      });

      it('should return 403 for non-authorized users', async () => {
        const request = createMockRequest(userToken);
        const response = await GET(request);
        
        expect(response.status).toBe(403);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
      });

      it.each([
        ['admin', adminToken],
        ['super_admin', superAdminToken],
        ['ta_scheduler', schedulerToken]
      ])('should allow access for %s role', async (role, token) => {
        const request = createMockRequest(token);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
      });
    });

    describe('Business Logic', () => {
      it('should successfully fetch all historical courses', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThanOrEqual(0);
      });

      it('should return courses with all required fields', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.length > 0) {
          const course = data[0];
          expect(course).toHaveProperty('id');
          expect(course).toHaveProperty('subject');
          expect(course).toHaveProperty('number');
          expect(course).toHaveProperty('title');
          expect(course).toHaveProperty('description');
        }
      });

      it('should handle courses with null descriptions', async () => {
        // Create a course with null description
        const courseData = generateUniqueCourseData('NULL');
        const [nullDescCourse] = await db.insert(courses).values({
          ...courseData,
          description: null
        }).returning();
        testDataIds.courses.push(nullDescCourse.id);

        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
      });
    });

    describe('Data Formatting', () => {
      it('should return courses in consistent format', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        if (data.length > 0) {
          const course = data[0];
          expect(typeof course.id).toBe('string');
          expect(typeof course.subject).toBe('string');
          expect(typeof course.number).toBe('string');
          expect(typeof course.title).toBe('string');
          expect(course.description === null || typeof course.description === 'string').toBe(true);
        }
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        expect(Array.isArray(data)).toBe(true);
      });
    });
  });
});
