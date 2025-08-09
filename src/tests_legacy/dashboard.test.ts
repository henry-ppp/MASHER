import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { courses, courseOfferings, terms } from '@/db/schema/academic';
import { taAllocations, taApplications, taRequests } from '@/db/schema/taFlow';
import { GET } from '@/app/api/dashboard/filters/route';
import { eq } from 'drizzle-orm';
import { NextRequest } from 'next/server';
import { createTestToken } from '@/tests/setup/auth';

describe('Dashboard Filters API', () => {
  let studentUserId: string;
  let adminUserId: string;
  let taSchedulerUserId: string;
  let instructorUserId: string;
  let testTermId: string;
  let testCourseId: string;
  let testOfferingId: string;
  let testApplicationId: string;
  let testRequestId: string;

  beforeAll(async () => {
    // Create test users
    const [studentUser] = await db.insert(users).values({
      ubcEmail: 'student.test@ubc.ca',
      username: 'studenttest',
      legalFirst: 'John',
      legalLast: 'Student',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    studentUserId = studentUser.id;

    const [adminUser] = await db.insert(users).values({
      ubcEmail: 'admin.test@ubc.ca',
      username: 'admintest',
      legalFirst: 'Admin',
      legalLast: 'User',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    adminUserId = adminUser.id;

    const [taSchedulerUser] = await db.insert(users).values({
      ubcEmail: 'scheduler.test@ubc.ca',
      username: 'schedulertest',
      legalFirst: 'Scheduler',
      legalLast: 'User',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    taSchedulerUserId = taSchedulerUser.id;

    const [instructorUser] = await db.insert(users).values({
      ubcEmail: 'instructor.test@ubc.ca',
      username: 'instructortest',
      legalFirst: 'Instructor',
      legalLast: 'User',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    instructorUserId = instructorUser.id;

    // Create roles
    await db.insert(roles).values([
      { userId: studentUserId, role: 'student', assignedBy: adminUserId },
      { userId: adminUserId, role: 'admin', assignedBy: adminUserId },
      { userId: taSchedulerUserId, role: 'ta_scheduler', assignedBy: adminUserId },
      { userId: instructorUserId, role: 'instructor', assignedBy: adminUserId },
    ]);

    // Create test term
    const [testTerm] = await db.insert(terms).values({
      code: 'F25',
      name: 'Fall 2025',
      startDate: new Date('2025-09-01'),
      endDate: new Date('2025-12-15'),
    }).returning();
    testTermId = testTerm.id;

    // Create test course
    const [testCourse] = await db.insert(courses).values({
      subject: 'CPSC',
      number: '110',
      title: 'Introduction to Programming',
      description: 'A test course',
    }).returning();
    testCourseId = testCourse.id;

    // Create test offering
    const [testOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      status: 'open',
    }).returning();
    testOfferingId = testOffering.id;

    // Create TA application
    const [testApplication] = await db.insert(taApplications).values({
      applicantId: studentUserId,
      status: 'pending',
    }).returning();
    testApplicationId = testApplication.id;

    // Create TA request
    const [testRequest] = await db.insert(taRequests).values({
      offeringId: testOfferingId,
      requestedBy: instructorUserId,
      numberOfTAs: 2,
      totalHours: 20,
      status: 'submitted',
    }).returning();
    testRequestId = testRequest.id;

    // Create TA allocation (accepted)
    await db.insert(taAllocations).values({
      applicationId: testApplicationId,
      requestId: testRequestId,
      assignedHours: 10,
      status: 'accepted',
      assignedBy: taSchedulerUserId,
    });
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(taAllocations).where(eq(taAllocations.applicationId, testApplicationId));
    await db.delete(taRequests).where(eq(taRequests.id, testRequestId));
    await db.delete(taApplications).where(eq(taApplications.id, testApplicationId));
    await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    await db.delete(courses).where(eq(courses.id, testCourseId));
    await db.delete(terms).where(eq(terms.id, testTermId));
    await db.delete(roles).where(eq(roles.userId, studentUserId));
    await db.delete(roles).where(eq(roles.userId, adminUserId));
    await db.delete(roles).where(eq(roles.userId, taSchedulerUserId));
    await db.delete(roles).where(eq(roles.userId, instructorUserId));
    await db.delete(users).where(eq(users.id, studentUserId));
    await db.delete(users).where(eq(users.id, adminUserId));
    await db.delete(users).where(eq(users.id, taSchedulerUserId));
    await db.delete(users).where(eq(users.id, instructorUserId));
  });

  const createMockRequest = (method: 'GET' = 'GET', url: string = '/api/dashboard/filters') => {
    const fullUrl = `http://localhost:3000${url}`;
    return new NextRequest(fullUrl, {
      method,
      headers: {
        'content-type': 'application/json',
      },
    });
  };

  it('should return correct data for student with accepted TA allocation', async () => {
    const token = createTestToken({ roles: ['student'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(false);
    expect(data.courses.length).toBe(1);

    const assignedCourse = data.courses[0];
    expect(assignedCourse.assignedHours).toBe(10);
    expect(assignedCourse.allocationStatus).toBe('accepted');
    expect(assignedCourse.code).toBe('CPSC 110');
    expect(assignedCourse.name).toBe('Introduction to Programming');
    expect(assignedCourse.section).toBe('001');
  });

  it('should return canViewAllTAs true for admin', async () => {
    const token = createTestToken({ roles: ['admin'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(true);
    expect(data.courses.length).toBe(1);
    expect(data.courses[0].code).toBe('CPSC 110');
    expect(data.courses[0].name).toBe('Introduction to Programming');
  });

  it('should return canViewAllTAs true for ta_scheduler', async () => {
    const token = createTestToken({ roles: ['ta_scheduler'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(true);
    expect(data.courses.length).toBe(1);
    expect(data.courses[0].code).toBe('CPSC 110');
  });

  it('should return canViewAllTAs true for super_admin', async () => {
    const token = createTestToken({ roles: ['super_admin'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(true);
    expect(data.courses.length).toBe(1);
  });

  it('should return all terms when no termId provided', async () => {
    const token = createTestToken({ roles: ['admin'] });
    const mockRequest = createMockRequest('GET', '/api/dashboard/filters');
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.terms.length).toBeGreaterThan(0);
    expect(data.courses.length).toBe(0); // No courses when no termId
    expect(data.tas.length).toBe(0);
  });

  it('should return current term information', async () => {
    const token = createTestToken({ roles: ['admin'] });
    const mockRequest = createMockRequest('GET', '/api/dashboard/filters');
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.currentTerm).toBeDefined();
    // The current term should be the one that includes today's date
    if (data.currentTerm) {
      expect(data.currentTerm.isCurrent).toBe(true);
    }
  });

  it('should reject requests without token', async () => {
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Unauthorized');
  });

  it('should reject invalid token', async () => {
    const mockRequest = createMockRequest();
    mockRequest.headers.set('authorization', 'Bearer invalid-token');
    mockRequest.nextUrl.searchParams.set('termId', testTermId);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(401);
    expect(data.error).toBe('Invalid token');
  });

  it('should handle student without TA assignments', async () => {
    const token = createTestToken({ roles: ['student'] });
    const mockRequest = createMockRequest('GET', '/api/dashboard/filters?termId=non-existent-term');
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(false);
    expect(data.courses.length).toBe(0);
  });

  it('should handle instructor role correctly', async () => {
    const token = createTestToken({ roles: ['instructor'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(false); 
    expect(data.courses.length).toBe(1); 
    expect(data.courses[0].code).toBe('CPSC 110');
  });

  it('should handle grad_student role correctly', async () => {
    const token = createTestToken({ roles: ['grad_student'] });
    const mockRequest = createMockRequest('GET', `/api/dashboard/filters?termId=${testTermId}`);
    mockRequest.headers.set('authorization', `Bearer ${token}`);

    const response = await GET(mockRequest);
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.canViewAllTAs).toBe(false);
    // Grad students should see courses they're assigned to (same as regular students)
    expect(data.courses.length).toBe(1);
  });
});
