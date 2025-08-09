import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PUT, DELETE } from '@/app/api/admin/offerings/[id]/route';
import { generateToken } from '@/lib/auth/jwt';
import { db } from '@/db/db';
import { eq } from 'drizzle-orm';
import { courseOfferings, courses, terms } from '@/db/schema';

let adminToken: string;
let schedulerToken: string;
let superAdminToken: string;
let userToken: string;
let testTermId: string;
let testCourseId: string;
let testOfferingId: string;

function validOfferingUpdate() {
  return {
    courseId: testCourseId,
    termId: testTermId,
    section: 'A01',
    seats: 60,
    status: 'open' as const,
    startDate: '2025-01-10',
    endDate: '2025-04-20',
    syllabusUrl: 'https://example.com/syllabus.pdf',
  };
}

describe('Admin Offerings [id] API', () => {
  beforeAll(async () => {
    adminToken = generateToken({ id: 'admin', userId: 'admin', email: 'admin@ubc.ca', username: 'admin', roles: ['admin'], rememberMe: false }, false);
    schedulerToken = generateToken({ id: 'sched', userId: 'sched', email: 'sched@ubc.ca', username: 'sched', roles: ['ta_scheduler'], rememberMe: false }, false);
    superAdminToken = generateToken({ id: 'super', userId: 'super', email: 'super@ubc.ca', username: 'super', roles: ['super_admin'], rememberMe: false }, false);
    userToken = generateToken({ id: 'user', userId: 'user', email: 'user@ubc.ca', username: 'user', roles: ['student'], rememberMe: false }, false);
    
    // Generate unique identifiers to avoid conflicts
    const uniqueId = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    
    // Setup test term, course, offering
    const [term] = await db.insert(terms).values({ 
      code: `2025W2${uniqueId}`, 
      name: `Winter 2025 ${uniqueId}`, 
      startDate: new Date('2025-01-01'), 
      endDate: new Date('2025-04-30') 
    }).returning();
    testTermId = term.id;
    
    const [course] = await db.insert(courses).values({ 
      subject: `TEST${uniqueId}`, 
      number: `10${uniqueId}`, 
      title: `Test Course ${uniqueId}`, 
      description: 'desc' 
    }).returning();
    testCourseId = course.id;
    
    const [offering] = await db.insert(courseOfferings).values({ 
      courseId: testCourseId, 
      termId: testTermId, 
      section: `${uniqueId.slice(-2)}`, // Use only last 2 digits to stay within 4 char limit
      seats: 40, 
      status: 'open', 
      startDate: '2025-01-10', 
      endDate: '2025-04-20', 
      isDeleted: false 
    }).returning();
    testOfferingId = offering.id;
  });

  afterAll(async () => {
    // Clean up in correct order to respect foreign key constraints
    // First delete any test offerings we created
    if (testOfferingId) {
      await db.delete(courseOfferings).where(eq(courseOfferings.id, testOfferingId));
    }
    
    // Then delete test course
    if (testCourseId) {
      await db.delete(courses).where(eq(courses.id, testCourseId));
    }
    
    // Finally delete test term
    if (testTermId) {
      await db.delete(terms).where(eq(terms.id, testTermId));
    }
  });

  it('should reject PUT without token', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'A01',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: () => null }, json: async () => validOfferingUpdate() } as any;
    const response = await PUT(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(401);
  });

  it('should reject DELETE without token', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'A02',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: () => null } } as any;
    const response = await DELETE(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(401);
  });

  it('should reject PUT with non-admin/scheduler/super_admin token', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'A03',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${userToken}` : null }, json: async () => validOfferingUpdate() } as any;
    const response = await PUT(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(401);
  });

  it('should reject DELETE with non-admin token', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'A04',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${userToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(401);
  });

  it('should reject PUT with missing fields', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'A05',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({ courseId: testCourseId }) } as any;
    const response = await PUT(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(400);
  });

  it('should return 404 if offering not found on PUT', async () => {
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => validOfferingUpdate() } as any;
    const response = await PUT(req, { params: { id: nonExistentId } });
    expect(response.status).toBe(404);
  });

  it('should return 404 if offering not found on DELETE', async () => {
    const nonExistentId = '00000000-0000-0000-0000-000000000000';
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: nonExistentId } });
    expect(response.status).toBe(404);
  });

  it('should update offering with valid data and admin token', async () => {
    // Create the offering within the same transaction context
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'U01',
      seats: 50,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    // Verify the offering exists before testing
    const existingOffering = await db.select().from(courseOfferings).where(eq(courseOfferings.id, freshOffering.id));
    expect(existingOffering).toHaveLength(1);

    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({ ...validOfferingUpdate(), section: 'B01' }) } as any;
    const response = await PUT(req, { params: { id: freshOffering.id } });
    expect(response.status).toBe(200);
    
    const data = await response.json();
    expect(data.id).toBe(freshOffering.id);
    expect(data.section).toBe('B01');
    expect(data.seats).toBe(60);
  });

  it('should delete offering with valid admin token', async () => {
    // Insert a new offering to delete within the same transaction context
    const [offering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'D01',
      seats: 60,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      syllabusUrl: 'https://example.com/syllabus.pdf',
      isDeleted: false,
    }).returning();
    
    // Verify the offering exists before testing
    const existingOffering = await db.select().from(courseOfferings).where(eq(courseOfferings.id, offering.id));
    expect(existingOffering).toHaveLength(1);
    
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: offering.id } });
    expect(response.status).toBe(200);
    
    // Verify the API returned the deleted record
    const data = await response.json();
    expect(data.id).toBe(offering.id);
    expect(data.section).toBe('D01');
  });

  it('should handle DB error gracefully on PUT', async () => {
    const [freshOffering] = await db.insert(courseOfferings).values({
      courseId: testCourseId,
      termId: testTermId,
      section: 'E01',
      seats: 30,
      status: 'open' as const,
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false
    }).returning();

    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null }, json: async () => ({ ...validOfferingUpdate(), courseId: 'invalid' }) } as any;
    const response = await PUT(req, { params: { id: freshOffering.id } });
    expect([400, 500]).toContain(response.status);
  });

  it('should handle DB error gracefully on DELETE', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: undefined as any } });
    expect([500, 404]).toContain(response.status);
  });
});
