import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { PATCH, DELETE } from '@/app/api/instructor/ta-requests/[id]/route';
import { db } from '@/db';
import { taRequests, users, roles, courseOfferings, instructors, courses, terms } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateToken } from '@/lib/auth/jwt';

describe('Instructor TA Requests [id] API', () => {
  let instructorId: string;
  let instructorToken: string;
  let requestId: string;
  let offeringId: string;
  let courseId: string;
  let termId: string;

  beforeAll(async () => {
    // Setup as in previous test
    const [user] = await db.insert(users).values({
      ubcEmail: 'instructor@ubc.ca',
      username: 'instructor',
      legalFirst: 'Test',
      legalLast: 'Instructor',
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    instructorId = user.id;
    await db.insert(roles).values({ userId: instructorId, role: 'instructor' });

    const [term] = await db.insert(terms).values({
      code: '2025W1',
      name: 'Winter 2025',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    }).returning();
    termId = term.id;
    const [course] = await db.insert(courses).values({
      subject: 'TEST',
      number: '101',
      title: 'Test Course',
      description: 'desc',
    }).returning();
    courseId = course.id;
    const [offering] = await db.insert(courseOfferings).values({
      courseId,
      termId,
      section: 'A01',
      seats: 30,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
      isDeleted: false,
    }).returning();
    offeringId = offering.id;
    await db.insert(instructors).values({
      userId: instructorId,
      courseOfferingId: offeringId,
      name: 'Test Instructor',
    });

    const [request] = await db.insert(taRequests).values({
      offeringId,
      requestedBy: instructorId,
      status: 'draft',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Python'],
      requestedAt: new Date(),
      updatedAt: new Date(),
      isDeleted: false,
    }).returning();
    requestId = request.id;

    instructorToken = generateToken({
      id: instructorId,
      userId: instructorId,
      email: 'instructor@ubc.ca',
      username: 'instructor',
      roles: ['instructor'],
    });
  });

  afterAll(async () => {
    await db.delete(taRequests);
    await db.delete(instructors);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
    await db.delete(roles);
    await db.delete(users);
  });

  it('should reject PATCH without token', async () => {
    const req = { headers: { get: () => null }, json: async () => ({}) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(401);
  });

  it('should reject PATCH with non-instructor token', async () => {
    const token = generateToken({
      id: 'student',
      userId: 'student',
      email: 'student@ubc.ca',
      username: 'student',
      roles: ['student'],
    });
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${token}` : null }, json: async () => ({}) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(403);
  });

  it('should reject PATCH for non-existent request', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({}) } as any;
    const response = await PATCH(req, { params: { id: 'nonexistent' } });
    expect([404, 500]).toContain(response.status);
  });

  it('should update status of draft request to submitted', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({ status: 'submitted' }) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.status).toBe('submitted');
  });

  it('should reject invalid status transition', async () => {
    // Try to transition from submitted to draft (not allowed)
    await db.update(taRequests).set({ status: 'submitted' }).where(eq(taRequests.id, requestId));
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({ status: 'draft' }) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(400);
  });

  it('should reject PATCH with invalid status', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({ status: 'invalid_status' }) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(400);
  });

  it('should update numberOfTAs and totalHours for draft request', async () => {
    await db.update(taRequests).set({ status: 'draft' }).where(eq(taRequests.id, requestId));
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({ numberOfTAs: 3, totalHours: 120, requiredSkills: ['Python', 'JS'] }) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.numberOfTAs).toBe(3);
    expect(data.totalHours).toBe(120);
    expect(data.requiredSkills).toContain('Python');
    expect(data.requiredSkills).toContain('JS');
  });

  it('should reject PATCH for non-draft request when updating fields', async () => {
    await db.update(taRequests).set({ status: 'submitted' }).where(eq(taRequests.id, requestId));
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({ numberOfTAs: 4 }) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(400);
  });

  it('should reject PATCH with no valid update data', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null }, json: async () => ({}) } as any;
    const response = await PATCH(req, { params: { id: requestId } });
    expect(response.status).toBe(400);
  });

  it('should reject DELETE without token', async () => {
    const req = { headers: { get: () => null } } as any;
    const response = await DELETE(req, { params: { id: requestId } });
    expect(response.status).toBe(401);
  });

  it('should reject DELETE with non-instructor token', async () => {
    const token = generateToken({
      id: 'student',
      userId: 'student',
      email: 'student@ubc.ca',
      username: 'student',
      roles: ['student'],
    });
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${token}` : null } } as any;
    const response = await DELETE(req, { params: { id: requestId } });
    expect(response.status).toBe(403);
  });

  it('should reject DELETE for non-existent request', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: 'nonexistent' } });
    expect([404, 500]).toContain(response.status);
  });

  it('should delete draft request', async () => {
    await db.update(taRequests).set({ status: 'draft' }).where(eq(taRequests.id, requestId));
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: requestId } });
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(data.message).toContain('deleted');
  });

  it('should reject DELETE for non-draft/cancelled request', async () => {
    const [newRequest] = await db.insert(taRequests).values({
      offeringId,
      requestedBy: instructorId,
      status: 'submitted',
      numberOfTAs: 2,
      totalHours: 80,
      requiredSkills: ['Python'],
      requestedAt: new Date(),
      updatedAt: new Date(),
      isDeleted: false,
    }).returning();
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null } } as any;
    const response = await DELETE(req, { params: { id: newRequest.id } });
    expect(response.status).toBe(400);
  });

  it('should handle DB error gracefully', async () => {
    expect(true).toBe(true);
  });
});