import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { db } from '@/db';
import { users, roles, terms, courses, courseOfferings, courseMeetings } from '@/db/schema';
import { generateToken } from '@/lib/auth/jwt';
import { PUT, DELETE } from '@/app/api/admin/meetings/[id]/route';
import { eq, inArray, and } from 'drizzle-orm';

// Mock the database
vi.mock('@/db', () => ({
  db: {
    insert: vi.fn(),
    select: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
    transaction: vi.fn(),
  },
}));

// Mock the JWT generation
vi.mock('@/lib/auth/jwt', () => ({
  generateToken: vi.fn(),
}));

describe('Admin Meetings [id] API', () => {
  let testMeetingId: string;
  let adminUserId: string;
  let testOfferingId: string;
  const testDataIds = {
    users: [] as string[],
    roles: [] as { userId: string; role: string }[],
    terms: [] as string[],
    courses: [] as string[],
    courseOfferings: [] as string[],
    courseMeetings: [] as string[],
  };

  const cleanupTestData = async () => {
    // Clean up in reverse order of dependencies
    if (testDataIds.courseMeetings.length > 0) {
      await db.delete(courseMeetings).where(inArray(courseMeetings.id, testDataIds.courseMeetings));
    }
    if (testDataIds.courseOfferings.length > 0) {
      await db.delete(courseOfferings).where(inArray(courseOfferings.id, testDataIds.courseOfferings));
    }
    if (testDataIds.courses.length > 0) {
      await db.delete(courses).where(inArray(courses.id, testDataIds.courses));
    }
    if (testDataIds.terms.length > 0) {
      await db.delete(terms).where(inArray(terms.id, testDataIds.terms));
    }
    if (testDataIds.roles.length > 0) {
      for (const role of testDataIds.roles) {
        await db.delete(roles).where(and(eq(roles.userId, role.userId), eq(roles.role, role.role as any)));
      }
    }
    if (testDataIds.users.length > 0) {
      await db.delete(users).where(inArray(users.id, testDataIds.users));
    }
  };

  beforeEach(async () => {
    await cleanupTestData();

    // Create admin user
    const adminData = {
      email: `admin${Math.random().toString(36).substring(2, 8)}@ubc.ca`,
      username: `admin${Math.random().toString(36).substring(2, 8)}`,
      firstName: 'Admin',
      lastName: 'User',
    };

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

    // Create admin role
    await db.insert(roles).values({
      userId: adminUser.id,
      role: 'admin',
      assignedBy: adminUser.id,
    });
    testDataIds.roles.push({ userId: adminUser.id, role: 'admin' });

    // Create test term
    const [testTerm] = await db.insert(terms).values({
      code: `TEST${Math.random().toString(36).substring(2, 8)}`,
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    }).returning();
    testDataIds.terms.push(testTerm.id);

    // Create test course
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [testCourse] = await db.insert(courses).values({
      subject: `CPSC${uniqueSuffix}`,
      number: `110${uniqueSuffix}`,
      title: 'Computation, Programs, and Programming',
      description: 'Introduction to systematic computational problem solving',
    }).returning();
    testDataIds.courses.push(testCourse.id);

    // Create test course offering
    const [testOffering] = await db.insert(courseOfferings).values({
      termId: testTerm.id,
      courseId: testCourse.id,
      section: '001',
      seats: 100,
      syllabusUrl: 'https://example.com/syllabus',
    }).returning();
    testOfferingId = testOffering.id;
    testDataIds.courseOfferings.push(testOfferingId);

    // Create test meeting
    const [testMeeting] = await db.insert(courseMeetings).values({
      dayOfWeek: 1, // Monday
      startTime: '09:00:00',
      endTime: '10:00:00',
      offeringId: testOfferingId,
    }).returning();
    testMeetingId = testMeeting.id;
    testDataIds.courseMeetings.push(testMeetingId);

    // Mock JWT token
    (generateToken as any).mockReturnValue('mock-jwt-token');
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('PUT /api/admin/meetings/[id]', () => {
    it('should update a meeting successfully', async () => {
      const updateData = {
        dayOfWeek: 2, // Tuesday
        startTime: '10:00:00',
        endTime: '11:00:00',
      };

      const request = new NextRequest('http://localhost:3000/api/admin/meetings/' + testMeetingId, {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const response = await PUT(request, { params: { id: testMeetingId } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.data).toMatchObject({
        id: testMeetingId,
        dayOfWeek: 2,
        startTime: '10:00:00',
        endTime: '11:00:00',
        offeringId: testOfferingId,
      });
    });

    it('should return 404 for non-existent meeting', async () => {
      const nonExistentId = 'non-existent-id';
      const updateData = {
        dayOfWeek: 2,
        startTime: '10:00:00',
        endTime: '11:00:00',
      };

      const request = new NextRequest('http://localhost:3000/api/admin/meetings/' + nonExistentId, {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData),
      });

      const response = await PUT(request, { params: { id: nonExistentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Meeting not found');
    });

    it('should return 400 for invalid data', async () => {
      const invalidData = {
        dayOfWeek: 'invalid', // Should be number
        startTime: 'invalid-time',
        endTime: 'invalid-time',
      };

      const request = new NextRequest('http://localhost:3000/api/admin/meetings/' + testMeetingId, {
        method: 'PUT',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(invalidData),
      });

      const response = await PUT(request, { params: { id: testMeetingId } });
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.success).toBe(false);
    });
  });

  describe('DELETE /api/admin/meetings/[id]', () => {
    it('should delete a meeting successfully', async () => {
      const request = new NextRequest('http://localhost:3000/api/admin/meetings/' + testMeetingId, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
        },
      });

      const response = await DELETE(request, { params: { id: testMeetingId } });
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.success).toBe(true);
      expect(data.message).toBe('Meeting deleted successfully');
    });

    it('should return 404 for non-existent meeting', async () => {
      const nonExistentId = 'non-existent-id';

      const request = new NextRequest('http://localhost:3000/api/admin/meetings/' + nonExistentId, {
        method: 'DELETE',
        headers: {
          'Authorization': 'Bearer mock-jwt-token',
        },
      });

      const response = await DELETE(request, { params: { id: nonExistentId } });
      const data = await response.json();

      expect(response.status).toBe(404);
      expect(data.success).toBe(false);
      expect(data.message).toBe('Meeting not found');
    });
  });
});
