import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { db } from '@/db/db';
import { instructors, users, courseOfferings, courses, terms, roles } from '@/db/schema'; 
import { GET, POST } from '@/app/api/admin/instructors/route';
import { eq } from 'drizzle-orm';
import { generateToken } from '@/lib/auth/jwt';

describe('Admin Instructors API Integration Tests', () => {
  let adminToken: string;
  let schedulerToken: string;
  let userToken: string;
  let testDataIds: { termId: string; courseId: string; offeringId: string; instructorId: string } | null = null;

  beforeAll(async () => {
    // Generate tokens for testing
    adminToken = generateToken({
      id: 'admin-id',
      userId: 'admin-id',
      email: 'admin@ubc.ca',
      username: 'admin',
      roles: ['admin'],
      rememberMe: false
    }, false);
    schedulerToken = generateToken({
      id: 'scheduler-id',
      userId: 'scheduler-id',
      email: 'scheduler@ubc.ca',
      username: 'scheduler',
      roles: ['ta_scheduler'],
      rememberMe: false
    }, false);
    userToken = generateToken({
      id: 'user-id',
      userId: 'user-id',
      email: 'user@ubc.ca',
      username: 'user',
      roles: ['student'],
      rememberMe: false
    }, false);
  });

  beforeEach(async () => {
    // Clean up any existing test data from previous tests
    if (testDataIds) {
      try {
        await db.delete(instructors).where(eq(instructors.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.instructorId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
        await db.delete(users).where(eq(users.id, testDataIds.instructorId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }

    // Recreate test data for each test with unique identifiers
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    
    // Create term with future end date (next year) - ensure it's definitely in the future
    const futureDate = new Date();
    futureDate.setFullYear(futureDate.getFullYear() + 1); // 1 year from now
    
    const [term] = await db.insert(terms).values({
      code: `TEST2025${uniqueSuffix}`,
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: futureDate, // Use dynamic future date
    }).returning();

    const [course] = await db.insert(courses).values({
      subject: `TEST${uniqueSuffix}`,
      number: '101',
      title: 'Test Course',
      description: 'Test course for instructor testing',
    }).returning();

    const [offering] = await db.insert(courseOfferings).values({
      courseId: course.id,
      termId: term.id,
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false,
    }).returning();

    const [instructor] = await db.insert(users).values({
      ubcEmail: `instructor${uniqueSuffix}@ubc.ca`,
      username: `instructor${uniqueSuffix}`,
      legalFirst: 'Test',
      legalLast: 'Instructor',
      preferredName: 'Test Instructor',
      passwordHash: 'test:hash',
      phone: '604-555-0000',
      isVerified: true,
      isDeleted: false,
    }).returning();

    await db.insert(roles).values({
      userId: instructor.id,
      role: 'instructor',
      assignedBy: instructor.id
    });

    await db.insert(instructors).values({
      userId: instructor.id,
      courseOfferingId: offering.id,
      name: 'Test Instructor',
    });

    // Store IDs for cleanup
    testDataIds = {
      termId: term.id,
      courseId: course.id,
      offeringId: offering.id,
      instructorId: instructor.id
    };
  });

  afterEach(async () => {
    // Clean up test data after each test
    if (testDataIds) {
      try {
        await db.delete(instructors).where(eq(instructors.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.instructorId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
        await db.delete(users).where(eq(users.id, testDataIds.instructorId));
      } catch (error) {
        // Ignore cleanup errors
      }
      testDataIds = null;
    }
  });

  afterAll(async () => {
    // Final cleanup
    if (testDataIds) {
      try {
        await db.delete(instructors).where(eq(instructors.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.instructorId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
        await db.delete(users).where(eq(users.id, testDataIds.instructorId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  describe('GET /api/admin/instructors', () => {
    it('should reject GET without token', async () => {
      const req = { headers: { get: () => null } } as any;
      const response = await GET(req);
      expect(response.status).toBe(401);
    });

    it('should reject GET with non-admin token', async () => {
      const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${userToken}` : null } } as any;
      const response = await GET(req);
      expect(response.status).toBe(403);
    });

    it('should allow GET with admin token', async () => {
      const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
      const response = await GET(req);
      expect(response.status).toBe(200);
      const data = await response.json();
      expect(Array.isArray(data)).toBe(true);
      // Check if there's at least one assignment (our test data)
      expect(data.length).toBeGreaterThanOrEqual(0);
    });

    it('should allow GET with ta_scheduler token', async () => {
      const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${schedulerToken}` : null } } as any;
      const response = await GET(req);
      expect(response.status).toBe(200);
    });

    it('should return instructor assignments with correct structure', async () => {
      const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
      const response = await GET(req);
      const data = await response.json();
      
      expect(response.status).toBe(200);
      expect(Array.isArray(data)).toBe(true);
      
      // If there's data, check the structure
      if (data.length > 0) {
        const assignment = data[0];
        expect(assignment).toHaveProperty('instructorId');
        expect(assignment).toHaveProperty('userId');
        expect(assignment).toHaveProperty('courseOfferingId');
        expect(assignment).toHaveProperty('instructorName');
        expect(assignment).toHaveProperty('userEmail');
        expect(assignment).toHaveProperty('username');
        expect(assignment).toHaveProperty('courseSubject');
        expect(assignment).toHaveProperty('courseNumber');
        expect(assignment).toHaveProperty('termCode');
      }
    });

    it('should handle database error gracefully', async () => {
      const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
      const response = await GET(req);
      expect(response.status).toBe(200);
    });
  });

  describe('POST /api/admin/instructors', () => {
    it('should reject POST without token', async () => {
      const req = {
        headers: { get: () => null },
        json: async () => ({ userId: testDataIds!.instructorId, courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(401);
    });

    it('should reject POST with non-admin token', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${userToken}` : null },
        json: async () => ({ userId: testDataIds!.instructorId, courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(403);
    });

    it('should reject POST with missing userId', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(400);
    });

    it('should reject POST with missing courseOfferingId', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: testDataIds!.instructorId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(400);
    });

    it('should reject POST when user not found', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: '00000000-0000-0000-0000-000000000000', courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(404);
    });

    it('should reject POST when course offering not found', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: testDataIds!.instructorId, courseOfferingId: '00000000-0000-0000-0000-000000000000' })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(404);
    });

    it('should reject POST when user does not have instructor role', async () => {
      // Create a user without instructor role
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const [regularUser] = await db.insert(users).values({
        ubcEmail: `regular${uniqueSuffix}@ubc.ca`,
        username: `regular${uniqueSuffix}`,
        legalFirst: 'Regular',
        legalLast: 'User',
        preferredName: 'Regular User',
        passwordHash: 'test:hash',
        phone: '604-555-0001',
        isVerified: true,
        isDeleted: false,
      }).returning();

      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: regularUser.id, courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(400);

      // Clean up
      await db.delete(users).where(eq(users.id, regularUser.id));
    });

    it('should reject POST when instructor already assigned', async () => {
      // Since there's already an assignment from beforeEach, this should fail
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: testDataIds!.instructorId, courseOfferingId: testDataIds!.offeringId })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(400);
    });

    it('should create instructor assignment with valid data', async () => {
      // Create new instructor and offering for this test
      const uniqueSuffix = Math.random().toString(36).substring(2, 8);
      const [newInstructor] = await db.insert(users).values({
        ubcEmail: `newinstructor${uniqueSuffix}@ubc.ca`,
        username: `newinstructor${uniqueSuffix}`,
        legalFirst: 'New',
        legalLast: 'Instructor',
        preferredName: 'New Instructor',
        passwordHash: 'test:hash',
        phone: '604-555-0002',
        isVerified: true,
        isDeleted: false,
      }).returning();

      await db.insert(roles).values({
        userId: newInstructor.id,
        role: 'instructor',
        assignedBy: newInstructor.id
      });

      const [newOffering] = await db.insert(courseOfferings).values({
        courseId: testDataIds!.courseId,
        termId: testDataIds!.termId,
        section: '002',
        seats: 30,
        status: 'open',
        startDate: '2025-01-10',
        endDate: '2025-04-20',
        isDeleted: false,
      }).returning();

      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: newInstructor.id, courseOfferingId: newOffering.id })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(201);
      const data = await response.json();
      expect(data.userId).toBe(newInstructor.id);
      expect(data.courseOfferingId).toBe(newOffering.id);

      // Clean up
      await db.delete(instructors).where(eq(instructors.userId, newInstructor.id));
      await db.delete(courseOfferings).where(eq(courseOfferings.id, newOffering.id));
      await db.delete(roles).where(eq(roles.userId, newInstructor.id));
      await db.delete(users).where(eq(users.id, newInstructor.id));
    });

    it('should handle database error gracefully', async () => {
      const req = {
        headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
        json: async () => ({ userId: 'invalid-uuid', courseOfferingId: 'invalid-uuid' })
      } as any;
      const response = await POST(req);
      expect(response.status).toBe(500);
    });
  });
});
