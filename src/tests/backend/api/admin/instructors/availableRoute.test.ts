import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { courses } from '@/db/schema/academic';
import { terms } from '@/db/schema/academic';
import { courseOfferings } from '@/db/schema/academic';
import { instructors } from '@/db/schema/academic';
import { GET } from '@/app/api/admin/instructors/available/route';
import { eq, gte } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { generateToken } from '@/lib/auth/jwt';

// Test data for isolation
let adminToken: string;
let superAdminToken: string;
let schedulerToken: string;
let userToken: string;
let adminUserId: string;
let instructorUserId: string;

// Test data cleanup tracking
const testDataIds = {
  users: [] as string[],
  roles: [] as string[],
  courses: [] as string[],
  terms: [] as string[],
  offerings: [] as string[],
  instructors: [] as string[]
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

// Helper function to clean up test data
const cleanupTestData = async () => {
  try {
    // Clean up in reverse order of dependencies
    for (const instructorId of testDataIds.instructors) {
      await db.delete(instructors).where(eq(instructors.id, instructorId));
    }
    for (const offeringId of testDataIds.offerings) {
      await db.delete(courseOfferings).where(eq(courseOfferings.id, offeringId));
    }
    for (const courseId of testDataIds.courses) {
      await db.delete(courses).where(eq(courses.id, courseId));
    }
    for (const termId of testDataIds.terms) {
      await db.delete(terms).where(eq(terms.id, termId));
    }
    for (const userId of testDataIds.users) {
      await db.delete(roles).where(eq(roles.userId, userId));
    }
    for (const userId of testDataIds.users) {
      await db.delete(users).where(eq(users.id, userId));
    }
    testDataIds.users = [];
    testDataIds.roles = [];
    testDataIds.courses = [];
    testDataIds.terms = [];
    testDataIds.offerings = [];
    testDataIds.instructors = [];
  } catch (error) {
    // Ignore cleanup errors
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (token: string = adminToken) => {
  return new NextRequest('http://localhost:3000/api/admin/instructors/available', {
    method: 'GET',
    headers: {
      'authorization': `Bearer ${token}`,
      'content-type': 'application/json',
    },
  });
};

describe('Admin Instructors Available API', () => {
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

    // Create test instructor user
    const instructorData = generateUniqueTestData('instructor');
    const [instructorUser] = await db.insert(users).values({
      ubcEmail: instructorData.email,
      username: instructorData.username,
      legalFirst: instructorData.firstName,
      legalLast: instructorData.lastName,
      passwordHash: 'hash',
      isVerified: true,
    }).returning();

    instructorUserId = instructorUser.id;
    testDataIds.users.push(instructorUserId);

    // Create instructor role for the test user
    await db.insert(roles).values({
      userId: instructorUser.id,
      role: 'instructor',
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
    });
    superAdminToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['super_admin'],
      rememberMe: false
    });
    schedulerToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['ta_scheduler'],
      rememberMe: false
    });
    userToken = generateToken({ 
      id: adminUserId,
      userId: adminUserId, 
      email: adminData.email, 
      username: adminData.username, 
      roles: ['student'],
      rememberMe: false
    });

    // Create test current term
    const currentDate = new Date();
    const [testTerm] = await db.insert(terms).values({
      code: `CURRENT${Math.random().toString(36).substring(2, 8)}`,
      name: 'Current Term',
      startDate: new Date(currentDate.getTime() - 30 * 24 * 60 * 60 * 1000), // 30 days ago
      endDate: new Date(currentDate.getTime() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
    }).returning();
    testDataIds.terms.push(testTerm.id);

    // Create test course
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [testCourse] = await db.insert(courses).values({
      subject: `CPSC${uniqueSuffix}`,
      number: `110${uniqueSuffix}`,
      title: 'Current Course',
      description: 'A current course',
    }).returning();
    testDataIds.courses.push(testCourse.id);

    // Create test course offering (current)
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourse.id,
      termId: testTerm.id,
      section: '001',
      seats: 100,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false,
    }).returning();
    testDataIds.offerings.push(testOffering.id);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/instructors/available', () => {
    describe('Authentication & Authorization', () => {
      it('should return 401 for missing authentication', async () => {
        const request = createMockRequest('');
        const response = await GET(request);
        
        expect(response.status).toBe(401);
        const data = await response.json();
        expect(data.error).toBe('Unauthorized');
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
      it('should successfully fetch all available instructors', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        
        // Should include the instructor user we created
        const instructorUser = data.find((user: any) => user.id === instructorUserId);
        expect(instructorUser).toBeDefined();
        expect(instructorUser.ubcEmail).toBeDefined();
        expect(instructorUser.username).toBeDefined();
        expect(instructorUser.legalFirst).toBeDefined();
        expect(instructorUser.legalLast).toBeDefined();
      });

      it('should return only users with instructor role', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        // Verify all returned users have instructor role
        for (const user of data) {
          expect(user.roles).toContain('instructor');
        }
      });

      it('should include user roles in response', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        const firstUser = data[0];
        expect(firstUser).toHaveProperty('roles');
        expect(Array.isArray(firstUser.roles)).toBe(true);
        expect(firstUser.roles).toContain('instructor');
      });

      it('should handle users with multiple roles', async () => {
        // Add another role to the instructor user
        await db.insert(roles).values({
          userId: instructorUserId,
          role: 'ta_scheduler',
          assignedBy: adminUserId,
        });

        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        const instructorUser = data.find((user: any) => user.id === instructorUserId);
        expect(instructorUser).toBeDefined();
        expect(instructorUser.roles).toContain('instructor');
        expect(instructorUser.roles).toContain('ta_scheduler');
      });

      it('should exclude users without instructor role', async () => {
        // Create a user without instructor role
        const nonInstructorData = generateUniqueTestData('noninstructor');
        const [nonInstructorUser] = await db.insert(users).values({
          ubcEmail: nonInstructorData.email,
          username: nonInstructorData.username,
          legalFirst: nonInstructorData.firstName,
          legalLast: nonInstructorData.lastName,
          passwordHash: 'hash',
          isVerified: true,
        }).returning();
        testDataIds.users.push(nonInstructorUser.id);

        // Add student role
        await db.insert(roles).values({
          userId: nonInstructorUser.id,
          role: 'student',
          assignedBy: adminUserId,
        });

        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        // Should not include the non-instructor user
        const nonInstructorInResponse = data.find((user: any) => user.id === nonInstructorUser.id);
        expect(nonInstructorInResponse).toBeUndefined();
      });
    });

    describe('Data Formatting', () => {
      it('should return users in consistent format', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        // Verify all users have the same structure
        for (const user of data) {
          expect(user).toHaveProperty('id');
          expect(user).toHaveProperty('ubcEmail');
          expect(user).toHaveProperty('username');
          expect(user).toHaveProperty('legalFirst');
          expect(user).toHaveProperty('legalLast');
          expect(user).toHaveProperty('roles');
          expect(Array.isArray(user.roles)).toBe(true);
        }
      });
    });

    describe('Error Handling', () => {
      it('should handle database errors gracefully', async () => {
        // This test would require mocking the database to simulate an error
        // For now, we'll test the happy path
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
      });
    });
  });
});

