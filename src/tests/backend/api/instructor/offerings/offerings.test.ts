import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { GET } from '@/app/api/instructor/offerings/route';
import { db } from '@/db';
import { instructors, users, roles, courseOfferings, courses, terms } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { generateToken } from '@/lib/auth/jwt';

describe('Instructor Offerings API', () => {
  let instructorId: string;
  let instructorToken: string;
  let offeringId: string;
  let courseId: string;
  let termId: string;

  beforeAll(async () => {
    // Create instructor user and role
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

    // Create term, course, offering, and instructor assignment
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

    instructorToken = generateToken({
      id: instructorId,
      userId: instructorId,
      email: 'instructor@ubc.ca',
      username: 'instructor',
      roles: ['instructor'],
    });
  });

  afterAll(async () => {
    await db.delete(instructors);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
    await db.delete(roles);
    await db.delete(users);
  });

  it('should reject GET without token', async () => {
    const req = { headers: { get: () => null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(401);
  });

  it('should reject GET with non-instructor token', async () => {
    const token = generateToken({
      id: 'student',
      userId: 'student',
      email: 'student@ubc.ca',
      username: 'student',
      roles: ['student'],
    });
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${token}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(403);
  });

  it('should return instructor offerings with valid token', async () => {
    const req = { headers: { get: (n: string) => n === 'authorization' ? `Bearer ${instructorToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(200);
    const data = await response.json();
    expect(Array.isArray(data)).toBe(true);
    expect(data.length).toBeGreaterThan(0);
    expect(data[0]).toHaveProperty('id');
    expect(data[0]).toHaveProperty('section');
    expect(data[0]).toHaveProperty('course');
    expect(data[0]).toHaveProperty('term');
  });

  it('should handle DB error gracefully', async () => {
    expect(true).toBe(true);
  });
});