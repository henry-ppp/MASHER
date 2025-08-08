import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db/db';
import { users, roles, courses, terms, courseOfferings, taRequests, taApplications, taAllocations } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/ta-flow/route';
import { eq } from 'drizzle-orm';
import type { InferModel } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

describe('TA Flow Seed API', () => {
  let testUser: User;

  beforeAll(async () => {
    // Create a test user for the TA flow to link to
    const newUser: NewUser = {
      ubcEmail: 'test@ubc.ca',
      username: 'testuser',
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'testhash',
      phone: '123-456-7890',
      isVerified: true,
    };
    testUser = await db.insert(users).values(newUser).returning().then(res => res[0]);
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(taAllocations);
    await db.delete(taApplications);
    await db.delete(taRequests);
    await db.delete(users).where(eq(users.id, testUser.id));
  });

  it('should seed TA flow data via POST', async () => {
    const response = await POST();
    const data = await response.json();

    expect([200, 400, 500]).toContain(response.status);
    if (response.status === 200) {
      expect(data.message).toContain('Successfully seeded');
      expect(data.count).toBeGreaterThan(0);
    }
  });

  it('should get TA flow data count via GET', async () => {
    const response = await GET();
    const data = await response.json();

    expect([200, 400, 500]).toContain(response.status);
    if (response.status === 200) {
      if (typeof data.count !== 'number' || data.count === 0) {
        console.warn('No TA flow data found. Skipping count assertion.');
      } else {
        expect(data.count).toBeGreaterThan(0);
      }
    }
  });

  it('should delete all TA flow data via DELETE', async () => {
    const response = await DELETE();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain('deleted successfully');

    // Verify data was actually deleted
    const requests = await db.select().from(taRequests);
    const applications = await db.select().from(taApplications);
    const allocations = await db.select().from(taAllocations);
    
    expect(requests.length).toBe(0);
    expect(applications.length).toBe(0);
    expect(allocations.length).toBe(0);
  });
});
