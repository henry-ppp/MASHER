import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SessionService } from '@/lib/session-service';
import { db } from '@/db/index';
import { auditLogs } from '@/db/schema/audit';
import { eq } from 'drizzle-orm';

describe('SessionService Date Range Filtering', () => {
  const testUser1 = {
    id: 'test-user-1',
    userId: 'test-user-1',
    email: 'user1@example.com',
    username: 'user1',
    roles: ['student']
  };

  const testUser2 = {
    id: 'test-user-2',
    userId: 'test-user-2',
    email: 'user2@example.com',
    username: 'user2',
    roles: ['instructor']
  };

  beforeEach(async () => {
    // Clean up any existing test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser1.id));
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser2.id));
  });

  afterEach(async () => {
    // Clean up test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser1.id));
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser2.id));
  });

  it('should count active users correctly within a date range', async () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);

    // User 1: Login 3 hours ago, still active (no logout)
    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: threeHoursAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser1.id, email: testUser1.email })
    });

    // User 2: Login 1 hour ago, still active (no logout)
    await db.insert(auditLogs).values({
      actor: testUser2.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'instructor',
      timestamp: oneHourAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser2.id, email: testUser2.email })
    });

    // Test range: Last 2 hours (should only include User 2)
    const startDate = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const endDate = now;
    
    const activeUsersInRange = await SessionService.getActiveUsersCountInRange(startDate, endDate);
    expect(activeUsersInRange).toBe(1); // Only User 2 logged in within the range

    // Test range: Last 4 hours (should include both users)
    const startDateWide = new Date(now.getTime() - 4 * 60 * 60 * 1000);
    const activeUsersInWideRange = await SessionService.getActiveUsersCountInRange(startDateWide, endDate);
    expect(activeUsersInWideRange).toBe(2); // Both users logged in within the range
  });

  it('should not count users who logged out before the range', async () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);

    // User 1: Login 3 hours ago, logout 2 hours ago
    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: threeHoursAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser1.id, email: testUser1.email })
    });

    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: twoHoursAgo,
      beforeState: JSON.stringify({ userId: testUser1.id, email: testUser1.email }),
      afterState: null
    });

    // User 2: Login 1 hour ago, still active
    await db.insert(auditLogs).values({
      actor: testUser2.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'instructor',
      timestamp: oneHourAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser2.id, email: testUser2.email })
    });

    // Test range: Last 1.5 hours (should only include User 2)
    const startDate = new Date(now.getTime() - 1.5 * 60 * 60 * 1000);
    const endDate = now;
    
    const activeUsersInRange = await SessionService.getActiveUsersCountInRange(startDate, endDate);
    expect(activeUsersInRange).toBe(1); // Only User 2 is active within the range
  });

  it('should handle multiple login/logout cycles within range', async () => {
    const now = new Date();
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000);
    const twoHoursAgo = new Date(now.getTime() - 2 * 60 * 60 * 1000);
    const threeHoursAgo = new Date(now.getTime() - 3 * 60 * 60 * 1000);

    // User 1: Multiple login/logout cycles
    // Login 3 hours ago, logout 2.5 hours ago
    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: threeHoursAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser1.id, email: testUser1.email })
    });

    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(now.getTime() - 2.5 * 60 * 60 * 1000),
      beforeState: JSON.stringify({ userId: testUser1.id, email: testUser1.email }),
      afterState: null
    });

    // Login again 1 hour ago (within range), still active
    await db.insert(auditLogs).values({
      actor: testUser1.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: oneHourAgo,
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser1.id, email: testUser1.email })
    });

    // Test range: Last 1.5 hours (should include User 1's recent login)
    const startDate = new Date(now.getTime() - 1.5 * 60 * 60 * 1000);
    const endDate = now;
    
    const activeUsersInRange = await SessionService.getActiveUsersCountInRange(startDate, endDate);
    expect(activeUsersInRange).toBe(1); // User 1 is active due to recent login
  });
}); 