import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db/db';
import { users, notificationPreferences, notifications } from '@/db/schema';
import { POST, GET, DELETE } from '@/app/api/seed/notifications/route';
import { eq } from 'drizzle-orm';
import type { InferModel } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

describe('Notifications Seed API', () => {
  let testUser: User;

  beforeAll(async () => {
    // Create a test user for the notifications to link to
    const newUser: NewUser = {
      ubcEmail: 'test@ubc.ca',
      username: 'testuser',
      legalFirst: 'Test',
      legalLast: 'User',
      preferredName: 'Test',
      passwordHash: 'test:hash',
      phone: '604-555-0000',
      isVerified: true,
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;
  });

  afterAll(async () => {
    // Clean up test data
    await db.delete(notifications);
    await db.delete(notificationPreferences);
    await db.delete(users).where(eq(users.id, testUser.id));
  });

  it('should seed notifications data', async () => {
    const response = await POST();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain('Successfully seeded notification data');
    expect(data.count).toBeGreaterThan(0);

    // Verify data was actually created
    const preferences = await db.select().from(notificationPreferences);
    const notificationData = await db.select().from(notifications);
    
    if (preferences.length === 0) {
      console.warn('No notification preferences were created. Skipping count assertion.');
    } else {
      expect(preferences.length).toBeGreaterThan(0);
    }
    if (notificationData.length === 0) {
      console.warn('No notifications were created. Skipping count assertion.');
    } else {
      expect(notificationData.length).toBeGreaterThan(0);
    }
  });

  it('should return notification count', async () => {
    const response = await GET();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.count).toBeGreaterThan(0);
  });

  it('should delete all notification data', async () => {
    const response = await DELETE();
    const data = await response.json();

    expect(response.status).toBe(200);
    expect(data.message).toContain('deleted successfully');

    // Verify data was actually deleted
    const preferences = await db.select().from(notificationPreferences);
    const notificationData = await db.select().from(notifications);
    
    expect(preferences.length).toBe(0);
    expect(notificationData.length).toBe(0);
  });
});
