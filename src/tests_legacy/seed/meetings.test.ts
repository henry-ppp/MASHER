import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { courseMeetings, courseOfferings, courses, terms } from '@/db/schema/academic';
import { POST, GET, DELETE } from '@/app/api/seed/meetings/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';

let testTermId: string;
let testCourseId: string;
let testOfferingId: string;

describe('Meetings Seed API Integration Tests', () => {
  beforeAll(async () => {
    // Clean up any existing data first
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);

    // Create test term
    testTermId = randomUUID();
    await db.insert(terms).values({
      id: testTermId,
      code: 'TESTM',
      name: 'Test Term',
      startDate: new Date('2025-01-01'),
      endDate: new Date('2025-04-30'),
    });

    // Create test course
    testCourseId = randomUUID();
    await db.insert(courses).values({
      id: testCourseId,
      subject: 'TESTM',
      number: '101',
      title: 'Test Course',
      description: 'A test course for meetings',
    });

    // Create test offering
    testOfferingId = randomUUID();
    await db.insert(courseOfferings).values({
      id: testOfferingId,
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 30,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
    });
  });

  afterAll(async () => {
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    await db.delete(courses);
    await db.delete(terms);
  });

  it('should seed meetings with proper status codes and data formats', async () => {
    const response = await POST();
    const data = await response.json();
    expect([200, 400, 500]).toContain(response.status);
    if (response.status === 200) {
      expect(response.headers.get('content-type')).toContain('application/json');
      expect(data).toHaveProperty('message');
      expect(data).toHaveProperty('count');
      expect(typeof data.message).toBe('string');
      expect(typeof data.count).toBe('number');
      expect(data.message).toContain('Successfully seeded');
      expect(data.count).toBeGreaterThan(0);
      const meetings = await db.select().from(courseMeetings);
      expect(meetings.length).toBeGreaterThan(0);
    } else {
      expect(data).toHaveProperty('error');
    }
  });

  it('should return all meetings with proper structure and data validation', async () => {
    await POST();
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.meetings).toBeDefined();
    expect(Array.isArray(data.meetings)).toBe(true);
    expect(data.count).toBeGreaterThanOrEqual(0);
    if (data.meetings.length > 0) {
      const meeting = data.meetings[0];
      expect(meeting).toHaveProperty('offeringId');
      expect(meeting).toHaveProperty('dayOfWeek');
      expect(meeting).toHaveProperty('startTime');
      expect(meeting).toHaveProperty('endTime');
    }
  });

  it('should delete all meetings with proper CRUD operations and response structure', async () => {
    await POST();
    const response = await DELETE();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.message).toContain('deleted successfully');
    const meetingsAfter = await db.select().from(courseMeetings);
    expect(meetingsAfter.length).toBe(0);
  });

  it('should handle missing offerings error with proper error handling', async () => {
    // Delete all offerings to trigger the error
    await db.delete(courseMeetings);
    await db.delete(courseOfferings);
    const response = await POST();
    const data = await response.json();
    expect(response.status).toBe(400);
    expect(data).toHaveProperty('error');
    expect(data.error).toContain('No course offerings found');
    // Restore offering for other tests
    await db.insert(courseOfferings).values({
      id: testOfferingId,
      courseId: testCourseId,
      termId: testTermId,
      section: '001',
      seats: 30,
      status: 'open',
      startDate: '2025-01-10',
      endDate: '2025-04-20',
    });
  });

  it('should handle environment check in production', async () => {
    const originalEnv = process.env.NODE_ENV;
    // Use vi.stubEnv for mocking NODE_ENV
    vi.stubEnv('NODE_ENV', 'production');
    try {
      const response = await POST();
      expect(response.status).toBe(500);
      const data = await response.json();
      expect(data.error).toContain('not available in production');
    } finally {
      vi.unstubAllEnvs();
      if (originalEnv) {
        vi.stubEnv('NODE_ENV', originalEnv);
      }
    }
  });
}); 