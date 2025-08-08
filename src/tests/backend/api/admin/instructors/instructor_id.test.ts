import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { db } from '@/db/db';
import { instructors, users, courseOfferings, courses, terms, roles } from '@/db/schema';
import { DELETE } from '@/app/api/admin/instructors/[id]/route';
import { eq } from 'drizzle-orm';
import { v4 as uuidv4 } from 'uuid';
import { NextRequest } from 'next/server';
import * as jwt from '@/lib/auth/jwt';
import type { TokenPayload } from '@/lib/auth/jwt';

// Helper to create a minimal mock NextRequest for tests
function mockNextRequest(request: Request): NextRequest {
  return {
    headers: request.headers,
    method: request.method,
    body: (request as any).body,
    url: request.url,
    cookies: {},
    geo: undefined,
    ip: undefined,
    nextUrl: { search: '', searchParams: new URLSearchParams() },
    clone: () => mockNextRequest(request),
  } as unknown as NextRequest;
}

// Test data IDs for cleanup
let testUserId: string;
let testInstructorId: string;
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;
let testInstructorAssignmentId: string;

// Mock JWT token for testing
const mockAdminToken = 'mock-admin-token';
const mockSchedulerToken = 'mock-scheduler-token';
const mockInstructorToken = 'mock-instructor-token';
const mockStudentToken = 'mock-student-token';

// Mock JWT verification
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn((token: string): TokenPayload | null => {
    const now = Math.floor(Date.now() / 1000);
    
    switch (token) {
      case mockAdminToken:
        return { 
          id: 'admin-user', 
          userId: 'admin-user',
          roles: ['admin'],
          sessionId: 'test-session-id',
          loginTime: now,
          lastActivity: now,
          rememberMe: false,
          email: 'test@ubc.ca',
          username: 'testuser'
        } as TokenPayload;
      case mockSchedulerToken:
        return { 
          id: 'scheduler-user', 
          userId: 'scheduler-user',
          roles: ['ta_scheduler'],
          sessionId: 'test-session-id',
          loginTime: now,
          lastActivity: now,
          rememberMe: false,
          email: 'test@ubc.ca',
          username: 'testuser'
        } as TokenPayload;
      case mockInstructorToken:
        return { 
          id: 'instructor-user', 
          userId: 'instructor-user',
          roles: ['instructor'],
          sessionId: 'test-session-id',
          loginTime: now,
          lastActivity: now,
          rememberMe: false,
          email: 'test@ubc.ca',
          username: 'testuser'
        } as TokenPayload;
      case mockStudentToken:
        return { 
          id: 'student-user', 
          userId: 'student-user',
          roles: ['student'],
          sessionId: 'test-session-id',
          loginTime: now,
          lastActivity: now,
          rememberMe: false,
          email: 'test@ubc.ca',
          username: 'testuser'
        } as TokenPayload;
      default:
        return null;
    }
  }),
}));

describe('DELETE /api/admin/instructors/[id] API Integration Tests', () => {
  let testDataIds: { termId: string; courseId: string; offeringId: string; instructorId: string; userId: string } | null = null;

  beforeEach(async () => {
    // Clean up any existing test data from previous tests
    if (testDataIds) {
      try {
        await db.delete(instructors).where(eq(instructors.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.userId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
        await db.delete(users).where(eq(users.id, testDataIds.instructorId));
        await db.delete(users).where(eq(users.id, testDataIds.userId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }

    // Assign UUIDs first
    testUserId = uuidv4();
    testInstructorId = uuidv4();
    testTermId = uuidv4();
    testCourseId = uuidv4();
    testOfferingId = uuidv4();

    // Create test term with unique code
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    await db.insert(terms).values({
      id: testTermId,
      code: `T${uniqueSuffix}`,
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    });

    // Create test course
    await db.insert(courses).values({
      id: testCourseId,
      subject: `TEST${uniqueSuffix}`,
      number: `${Math.floor(Math.random() * 900) + 100}`,
      title: 'Test Course',
      description: 'A test course for instructor testing',
    });

    // Create test offering
    await db.insert(courseOfferings).values({
      id: testOfferingId,
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 50,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
    });

    // Create test user (regular user)
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: `testuser-${uniqueSuffix}@ubc.ca`,
      username: `testuser-${uniqueSuffix}`,
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'test:hash',
      phone: '604-555-0000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testuser',
      isVerified: true,
      isDeleted: false,
    });

    // Create test instructor user
    await db.insert(users).values({
      id: testInstructorId,
      ubcEmail: `instructor-${uniqueSuffix}@ubc.ca`,
      username: `instructor-${uniqueSuffix}`,
      legalFirst: 'Test',
      legalLast: 'Instructor',
      preferredName: 'Test Instructor',
      passwordHash: 'test:hash',
      phone: '604-555-0001',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=testinstructor',
      isVerified: true,
      isDeleted: false,
    });

    // Create instructor role
    await db.insert(roles).values({
      userId: testInstructorId,
      role: 'instructor',
      assignedBy: testInstructorId
    });

    // Create instructor assignment
    const instructorAssignment = await db.insert(instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Test Instructor',
    }).returning();
    testInstructorAssignmentId = instructorAssignment[0].id;

    // Store IDs for cleanup
    testDataIds = {
      termId: testTermId,
      courseId: testCourseId,
      offeringId: testOfferingId,
      instructorId: testInstructorId,
      userId: testUserId
    };
  });

  afterEach(async () => {
    // Clean up test data - use targeted cleanup
    if (testDataIds) {
      try {
        await db.delete(instructors).where(eq(instructors.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.instructorId));
        await db.delete(roles).where(eq(roles.userId, testDataIds.userId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
        await db.delete(users).where(eq(users.id, testDataIds.instructorId));
        await db.delete(users).where(eq(users.id, testDataIds.userId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  it('should delete instructor assignment with valid admin token', async () => {
    // Insert a new instructor assignment to delete
    const newAssignment = await db.insert(instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Delete Me',
    }).returning();
    const id = newAssignment[0].id;

    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${mockAdminToken}` : null },
    } as any;
    const response = await DELETE(req, { params: { id } });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.message).toContain('removed successfully');

    // Verify it is deleted from DB
    const [dbAssignment] = await db.select().from(instructors).where(eq(instructors.id, id));
    expect(dbAssignment).toBeUndefined();
  });

  it('should return 404 when deleting an instructor assignment that was already deleted', async () => {
    // Insert a new instructor assignment to delete
    const newAssignment = await db.insert(instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Delete Twice',
    }).returning();
    const id = newAssignment[0].id;

    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${mockAdminToken}` : null },
    } as any;
    // First delete
    const firstResponse = await DELETE(req, { params: { id } });
    expect(firstResponse.status).toBe(200);
    // Second delete (should return 404)
    const secondResponse = await DELETE(req, { params: { id } });
    expect(secondResponse.status).toBe(404);
    const data = await secondResponse.json();
    expect(data.error).toContain('not found');
  });

  it('should allow ta_scheduler and super_admin to delete', async () => {
    // Insert a new instructor assignment to delete
    const newAssignment = await db.insert(instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Delete Me 2',
    }).returning();
    const id = newAssignment[0].id;

    // ta_scheduler
    let req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${mockSchedulerToken}` : null } } as any;
    let response = await DELETE(req, { params: { id } });
    expect(response.status).toBe(200);
    let data = await response.json();
    expect(data.message).toContain('removed successfully');

    // super_admin
    const newAssignment2 = await db.insert(instructors).values({
      userId: testInstructorId,
      courseOfferingId: testOfferingId,
      name: 'Delete Me 3',
    }).returning();
    const id2 = newAssignment2[0].id;
    req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer super_admin_token` : null } } as any;
    // Patch mock to return super_admin
    vi.mocked(jwt.verifyToken).mockImplementationOnce((token: string) => {
      if (token === 'super_admin_token') {
        return {
          id: 'super',
          userId: 'super',
          email: 'super@ubc.ca',
          username: 'superadmin',
          roles: ['super_admin'],
        };
      }
      return null;
    });
    response = await DELETE(req, { params: { id: id2 } });
    expect(response.status).toBe(200);
    data = await response.json();
    expect(data.message).toContain('removed successfully');
  });

  it('should return 401 if no token provided', async () => {
    const req = { headers: { get: () => null } } as any;
    const response = await DELETE(req, { params: { id: testInstructorAssignmentId } });
    expect(response.status).toBe(401);
    const data = await response.json();
    expect(data.error).toBe('No token provided');
  });

  it('should return 403 if user is not admin/ta_scheduler/super_admin', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${mockStudentToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: testInstructorAssignmentId } });
    expect(response.status).toBe(403);
    const data = await response.json();
    expect(data.error).toBe('Unauthorized');
  });

  it('should return 400 if id param is missing', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${mockAdminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: undefined as any } });
    expect(response.status).toBe(400);
    const data = await response.json();
    expect(data.error).toContain('ID is required');
  });

  it('should return 404 if instructor assignment not found', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${mockAdminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: uuidv4() } });
    expect(response.status).toBe(404);
    const data = await response.json();
    expect(data.error).toContain('not found');
  });

  it('should return 500 on database error', async () => {
    // Patch db.delete to throw
    const origDelete = db.delete;
    vi.spyOn(db, 'delete').mockImplementationOnce(() => { throw new Error('DB error'); });
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${mockAdminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: testInstructorAssignmentId } });
    expect(response.status).toBe(500);
    const data = await response.json();
    expect(data.error).toContain('Internal server error');
    vi.restoreAllMocks();
  });
});
