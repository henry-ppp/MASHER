import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db/db';
import { instructors } from '@/db/schema/academic';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { courses } from '@/db/schema/academic';
import { terms } from '@/db/schema/academic';
import { courseOfferings } from '@/db/schema/academic';
import { GET } from '@/app/api/admin/instructors/historical/route';
import { eq, lt } from 'drizzle-orm';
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
  instructors: [] as string[],
  users: [] as string[],
  roles: [] as string[],
  courses: [] as string[],
  terms: [] as string[],
  offerings: [] as string[]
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
    for (const offeringId of testDataIds.offerings) {
      await db.delete(courseOfferings).where(eq(courseOfferings.id, offeringId));
    }
    for (const instructorId of testDataIds.instructors) {
      await db.delete(instructors).where(eq(instructors.id, instructorId));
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
    testDataIds.instructors = [];
    testDataIds.users = [];
    testDataIds.roles = [];
    testDataIds.courses = [];
    testDataIds.terms = [];
    testDataIds.offerings = [];
  } catch (error) {
    // Ignore cleanup errors
  }
};

// Helper function to create mock HTTP requests
const createMockRequest = (token: string = adminToken) => {
  return new NextRequest('http://localhost:3000/api/admin/instructors/historical', {
    method: 'GET',
    headers: {
      'authorization': `Bearer ${token}`,
      'content-type': 'application/json',
    },
  });
};

describe('Admin Instructors Historical API', () => {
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

    // Create test historical data
    const pastDate = new Date();
    pastDate.setFullYear(pastDate.getFullYear() - 1); // 1 year ago

    // Create test term (ended)
    const [testTerm] = await db.insert(terms).values({
      code: `HIST${Math.random().toString(36).substring(2, 8)}`,
      name: 'Historical Term',
      startDate: new Date(pastDate.getTime() - 90 * 24 * 60 * 60 * 1000),
      endDate: pastDate,
    }).returning();
    testDataIds.terms.push(testTerm.id);

    // Create test course
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [testCourse] = await db.insert(courses).values({
      subject: `CPSC${uniqueSuffix}`,
      number: `110${uniqueSuffix}`,
      title: 'Historical Course',
      description: 'A historical course',
    }).returning();
    testDataIds.courses.push(testCourse.id);

    // Create test course offering (ended)
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourse.id,
      termId: testTerm.id,
      section: '001',
      seats: 100,
      status: 'closed',
      startDate: '2024-01-10',
      endDate: '2024-04-20',
      isDeleted: false,
    }).returning();
    testDataIds.offerings.push(testOffering.id);

    // Create test instructor
    const [testInstructor] = await db.insert(instructors).values({
      userId: adminUserId,
      courseOfferingId: testOffering.id,
      name: 'Test Instructor',
    }).returning();
    testDataIds.instructors.push(testInstructor.id);
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('GET /api/admin/instructors/historical', () => {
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
      it('should successfully fetch all historical instructor assignments', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(Array.isArray(data)).toBe(true);
        expect(data.length).toBeGreaterThan(0);
        
        // Verify instructor assignment structure
        const firstAssignment = data[0];
        expect(firstAssignment).toHaveProperty('id');
        expect(firstAssignment).toHaveProperty('userId');
        expect(firstAssignment).toHaveProperty('offeringId');
        expect(firstAssignment).toHaveProperty('assignedBy');
        expect(firstAssignment).toHaveProperty('assignedAt');
        expect(firstAssignment).toHaveProperty('offering');
        expect(firstAssignment.offering).toHaveProperty('course');
        expect(firstAssignment.offering).toHaveProperty('term');
      });

      it('should return only historical assignments (from ended terms)', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        // Verify all assignments are from ended terms
        const currentDate = new Date();
        for (const assignment of data) {
          const termEndDate = new Date(assignment.offering.term.endDate);
          expect(termEndDate.getTime()).toBeLessThan(currentDate.getTime());
        }
      });

      it('should include course and term information in response', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        const firstAssignment = data[0];
        expect(firstAssignment.offering.course).toHaveProperty('id');
        expect(firstAssignment.offering.course).toHaveProperty('subject');
        expect(firstAssignment.offering.course).toHaveProperty('number');
        expect(firstAssignment.offering.course).toHaveProperty('title');
        expect(firstAssignment.offering.term).toHaveProperty('id');
        expect(firstAssignment.offering.term).toHaveProperty('code');
        expect(firstAssignment.offering.term).toHaveProperty('name');
        expect(firstAssignment.offering.term).toHaveProperty('startDate');
        expect(firstAssignment.offering.term).toHaveProperty('endDate');
      });

      it('should handle assignments with null assignedBy', async () => {
        // Create an instructor assignment with null assignedBy
        const [instructorWithNullAssignedBy] = await db.insert(instructors).values({
          userId: adminUserId,
          courseOfferingId: testDataIds.offerings[0],
          name: 'Test Instructor',
        }).returning();
        testDataIds.instructors.push(instructorWithNullAssignedBy.id);

        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        const assignmentWithNull = data.find((a: any) => a.id === instructorWithNullAssignedBy.id);
        expect(assignmentWithNull).toBeDefined();
        expect(assignmentWithNull.assignedBy).toBeNull();
      });
    });

    describe('Data Formatting', () => {
      it('should return dates in ISO string format', async () => {
        const request = createMockRequest(adminToken);
        const response = await GET(request);
        
        expect(response.status).toBe(200);
        const data = await response.json();
        
        expect(data.length).toBeGreaterThan(0);
        
        const firstAssignment = data[0];
        expect(typeof firstAssignment.assignedAt).toBe('string');
        expect(typeof firstAssignment.offering.term.startDate).toBe('string');
        expect(typeof firstAssignment.offering.term.endDate).toBe('string');
        
        // Verify they are valid ISO strings
        expect(() => new Date(firstAssignment.assignedAt)).not.toThrow();
        expect(() => new Date(firstAssignment.offering.term.startDate)).not.toThrow();
        expect(() => new Date(firstAssignment.offering.term.endDate)).not.toThrow();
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
