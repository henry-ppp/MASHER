import { describe, it, expect, beforeAll, afterAll, beforeEach, afterEach } from 'vitest';
import { GET, POST } from '@/app/api/admin/meetings/route';
import { generateToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { eq } from 'drizzle-orm';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema';
import { offeringStatusEnum } from '@/db/schema/enums';

let adminToken: string;
let schedulerToken: string;
let superAdminToken: string;
let userToken: string;
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;
let testMeetingId: string;

// Helper to create a valid meeting payload
function validMeetingPayload() {
  return {
    offeringId: testOfferingId,
    dayOfWeek: 2,
    startTime: '10:00:00',
    endTime: '11:30:00',
  };
}

describe('Admin Meetings API Integration Tests', () => {
  let testDataIds: { termId: string; courseId: string; offeringId: string } | null = null;

  beforeAll(async () => {
    adminToken = generateToken({ id: 'admin', userId: 'admin', email: 'admin@ubc.ca', username: 'admin', roles: ['admin'], rememberMe: false }, false);
    schedulerToken = generateToken({ id: 'sched', userId: 'sched', email: 'sched@ubc.ca', username: 'sched', roles: ['ta_scheduler'], rememberMe: false }, false);
    superAdminToken = generateToken({ id: 'super', userId: 'super', email: 'super@ubc.ca', username: 'super', roles: ['super_admin'], rememberMe: false }, false);
    userToken = generateToken({ id: 'user', userId: 'user', email: 'user@ubc.ca', username: 'user', roles: ['student'], rememberMe: false }, false);
  });

  beforeEach(async () => {
    // Clean up any existing test data in correct order
    if (testDataIds) {
      try {
        await db.delete(courseMeetings).where(eq(courseMeetings.offeringId, testDataIds.offeringId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }

    // Create test data with unique identifiers
    const uniqueSuffix = Math.random().toString(36).substring(2, 8);
    const [term] = await db.insert(terms).values({ 
      code: `2025W1${uniqueSuffix}`, 
      name: 'Winter 2025', 
      startDate: new Date('2025-01-01'), 
      endDate: new Date('2025-04-30') 
    }).returning();
    testTermId = term.id;
    
    const [course] = await db.insert(courses).values({ 
      subject: `T${uniqueSuffix.substring(0, 4)}`, 
      number: '101', 
      title: 'Test Course', 
      description: 'desc' 
    }).returning();
    testCourseId = course.id;
    
    const [offering] = await db.insert(courseOfferings).values({ 
      courseId: testCourseId, 
      termId: testTermId, 
      section: '001', 
      seats: 30, 
      status: offeringStatusEnum.enumValues[0], 
      startDate: '2025-01-10', 
      endDate: '2025-04-20', 
      isDeleted: false 
    }).returning();
    testOfferingId = offering.id;

    testDataIds = { termId: testTermId, courseId: testCourseId, offeringId: testOfferingId };
  });

  afterEach(async () => {
    // Clean up test data in correct order
    if (testDataIds) {
      try {
        await db.delete(courseMeetings).where(eq(courseMeetings.offeringId, testDataIds.offeringId));
        await db.delete(courseOfferings).where(eq(courseOfferings.id, testDataIds.offeringId));
        await db.delete(courses).where(eq(courses.id, testDataIds.courseId));
        await db.delete(terms).where(eq(terms.id, testDataIds.termId));
      } catch (error) {
        // Ignore cleanup errors
      }
    }
  });

  it('should reject GET without token', async () => {
    const req = { headers: { get: () => null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(401);
  });
  it('should reject GET with non-admin/scheduler/super_admin token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${userToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(401);
  });
  it('should allow GET with admin token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
  });
  it('should allow GET with ta_scheduler token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${schedulerToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(200);
  });
  it('should allow GET with super_admin token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${superAdminToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(200);
  });

  it('should reject POST without token', async () => {
    const req = { headers: { get: () => null }, json: async () => ({
      offeringId: testOfferingId,
      dayOfWeek: 2,
      startTime: '10:00:00',
      endTime: '11:30:00',
    }) } as any;
    const response = await POST(req);
    expect(response.status).toBe(401);
  });
  it('should reject POST with non-admin token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${userToken}` : null }, json: async () => ({
      offeringId: testOfferingId,
      dayOfWeek: 2,
      startTime: '10:00:00',
      endTime: '11:30:00',
    }) } as any;
    const response = await POST(req);
    expect(response.status).toBe(401);
  });
  it('should reject POST with missing fields', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({ offeringId: testOfferingId }) } as any;
    const response = await POST(req);
    expect(response.status).toBe(400);
  });
  it('should create a meeting with valid data and admin token', async () => {
    // Get the current offering ID from the database to ensure it exists
    const [currentOffering] = await db.select().from(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    expect(currentOffering).toBeDefined();
    
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({
      offeringId: currentOffering.id,
      dayOfWeek: 2,
      startTime: '10:00:00',
      endTime: '11:30:00',
    }) } as any;
    const response = await POST(req);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.offeringId).toBe(currentOffering.id);
    expect(data.dayOfWeek).toBe(2);
    expect(data.startTime).toBe('10:00:00');
    expect(data.endTime).toBe('11:30:00');
    testMeetingId = data.id;
  });
  it('should handle DB error gracefully', async () => {
    // Simulate by passing invalid offeringId
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({ offeringId: 'invalid', dayOfWeek: 2, startTime: '10:00:00', endTime: '11:30:00' }) } as any;
    const response = await POST(req);
    expect([400, 500]).toContain(response.status);
  });
});
