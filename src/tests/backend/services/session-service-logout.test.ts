import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { SessionService } from '@/lib/session-service';
import { generateToken } from '@/lib/auth/jwt';
import { db } from '@/db/index';
import { auditLogs } from '@/db/schema/audit';
import { eq, and, gte } from 'drizzle-orm';

describe('SessionService Logout Behavior', () => {
  const testUser = {
    id: 'test-user-id',
    userId: 'test-user-id',
    email: 'test@example.com',
    username: 'testuser',
    roles: ['student']
  };

  beforeEach(async () => {
    // Clean up any existing test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser.id));
  });

  afterEach(async () => {
    // Clean up test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser.id));
  });

  it('should decrease active users count after logout', async () => {
    // Simulate a login event
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser.id, email: testUser.email })
    });

    // Check active users after login (should be 1)
    const activeUsersAfterLogin = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsersAfterLogin).toBe(1);

    // Simulate a logout event
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      beforeState: JSON.stringify({ userId: testUser.id, email: testUser.email }),
      afterState: null
    });

    // Check active users after logout (should be 0)
    const activeUsersAfterLogout = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsersAfterLogout).toBe(0);
  });

  it('should handle multiple login/logout cycles correctly', async () => {
    // First login
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 20 * 60 * 1000), // 20 minutes ago
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser.id, email: testUser.email })
    });

    // First logout
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      beforeState: JSON.stringify({ userId: testUser.id, email: testUser.email }),
      afterState: null
    });

    // Second login (more recent)
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser.id, email: testUser.email })
    });

    // Check active users (should be 1 because most recent login is within 30 minutes)
    const activeUsers = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsers).toBe(1);

    // Second logout
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      beforeState: JSON.stringify({ userId: testUser.id, email: testUser.email }),
      afterState: null
    });

    // Check active users after second logout (should be 0)
    const activeUsersAfterSecondLogout = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsersAfterSecondLogout).toBe(0);
  });

  it('should handle tab close events as logout', async () => {
    // Simulate a login event
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser.id, email: testUser.email })
    });

    // Check active users after login (should be 1)
    const activeUsersAfterLogin = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsersAfterLogin).toBe(1);

    // Simulate a tab close event
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'TAB_CLOSE',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      beforeState: JSON.stringify({ userId: testUser.id, email: testUser.email }),
      afterState: null
    });

    // Check active users after tab close (should be 0)
    const activeUsersAfterTabClose = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsersAfterTabClose).toBe(0);
  });

  it('should not count users who logged out before their login in the time window', async () => {
    // Simulate a login event outside the time window
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGIN_SUCCESS',
      target: 'user_authentication',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 40 * 60 * 1000), // 40 minutes ago (outside 30-min window)
      beforeState: null,
      afterState: JSON.stringify({ userId: testUser.id, email: testUser.email })
    });

    // Simulate a logout event within the time window
    await db.insert(auditLogs).values({
      actor: testUser.id,
      action: 'LOGOUT_SUCCESS',
      target: 'user_session',
      tableName: 'users',
      role: 'student',
      timestamp: new Date(Date.now() - 10 * 60 * 1000), // 10 minutes ago
      beforeState: JSON.stringify({ userId: testUser.id, email: testUser.email }),
      afterState: null
    });

    // Check active users (should be 0 because login was outside the time window)
    const activeUsers = await SessionService.getActiveUsersCountWithJWTValidation(30);
    expect(activeUsers).toBe(0);
  });
}); 