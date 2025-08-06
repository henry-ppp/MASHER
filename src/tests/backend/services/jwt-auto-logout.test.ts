import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { generateToken, verifyTokenWithLogout, isTokenExpired } from '@/lib/auth/jwt';
import { db } from '@/db/index';
import { auditLogs } from '@/db/schema/audit';
import { eq } from 'drizzle-orm';
import jwt from 'jsonwebtoken';

describe('JWT Auto Logout on Expiration', () => {
  const testUser = {
    id: 'test-user-jwt',
    userId: 'test-user-jwt',
    email: 'jwt-test@example.com',
    username: 'jwttest',
    roles: ['student']
  };

  beforeEach(async () => {
    // Clean up any existing test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser.userId));
  });

  afterEach(async () => {
    // Clean up test audit logs
    await db.delete(auditLogs).where(eq(auditLogs.actor, testUser.userId));
  });

  it('should log automatic logout when JWT token is expired', async () => {
    // Create an already expired token (expired 1 hour ago)
    const expiredToken = jwt.sign(
      {
        ...testUser,
        sessionId: 'test-session-123',
        loginTime: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
        lastActivity: Math.floor(Date.now() / 1000) - 3600,
        rememberMe: false
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { expiresIn: '1h' }
    );

    // Manually expire the token by creating a new one with the same payload but expired
    const expiredPayload = {
      ...testUser,
      sessionId: 'test-session-123',
      loginTime: Math.floor(Date.now() / 1000) - 3600,
      lastActivity: Math.floor(Date.now() / 1000) - 3600,
      rememberMe: false,
      iat: Math.floor(Date.now() / 1000) - 7200, // Issued 2 hours ago
      exp: Math.floor(Date.now() / 1000) - 3600  // Expired 1 hour ago
    };

    const manuallyExpiredToken = jwt.sign(
      expiredPayload,
      process.env.JWT_SECRET || 'your-secret-key',
      { noTimestamp: true }
    );

    // Verify token is expired
    expect(isTokenExpired(manuallyExpiredToken)).toBe(true);

    // Try to verify the expired token (should log automatic logout)
    try {
      await verifyTokenWithLogout(manuallyExpiredToken);
      expect.fail('Should have thrown an error for expired token');
    } catch (error) {
      expect(error.message).toBe('Invalid token');
    }

    // Check that automatic logout was logged
    const logoutEvents = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.actor, testUser.userId));

    expect(logoutEvents).toHaveLength(1);
    expect(logoutEvents[0].action).toBe('LOGOUT_SUCCESS');
    
    // Check that the reason is logged in beforeState
    const beforeState = JSON.parse(logoutEvents[0].beforeState as string);
    expect(beforeState.reason).toBe('JWT_TOKEN_EXPIRED');
    expect(beforeState.userId).toBe(testUser.userId);
    expect(beforeState.sessionId).toBe('test-session-123');
  });

  it('should not log logout for valid tokens', async () => {
    // Create a valid token
    const validToken = generateToken({ ...testUser, rememberMe: false }, false);

    // Verify the valid token
    const payload = await verifyTokenWithLogout(validToken);
    expect(payload).toBeDefined();
    expect(payload?.userId).toBe(testUser.userId);

    // Check that no logout was logged
    const logoutEvents = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.actor, testUser.userId));

    expect(logoutEvents).toHaveLength(0);
  });

  it('should handle malformed tokens gracefully', async () => {
    const malformedToken = 'invalid.token.format';

    try {
      await verifyTokenWithLogout(malformedToken);
      expect.fail('Should have thrown an error for malformed token');
    } catch (error) {
      expect(error.message).toBe('Invalid token');
    }

    // Check that no logout was logged for malformed token
    const logoutEvents = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.actor, testUser.userId));

    expect(logoutEvents).toHaveLength(0);
  });

  it('should handle tokens without userId gracefully', async () => {
    // Create a token without userId
    const invalidToken = jwt.sign(
      {
        id: 'test-user-jwt',
        email: 'jwt-test@example.com',
        username: 'jwttest',
        roles: ['student'],
        sessionId: 'test-session-123',
        loginTime: Math.floor(Date.now() / 1000) - 3600,
        lastActivity: Math.floor(Date.now() / 1000) - 3600,
        rememberMe: false,
        iat: Math.floor(Date.now() / 1000) - 7200,
        exp: Math.floor(Date.now() / 1000) - 3600
      },
      process.env.JWT_SECRET || 'your-secret-key',
      { noTimestamp: true }
    );

    try {
      await verifyTokenWithLogout(invalidToken);
      expect.fail('Should have thrown an error for expired token');
    } catch (error) {
      expect(error.message).toBe('Invalid token');
    }

    // Check that no logout was logged (no userId in token)
    const logoutEvents = await db
      .select()
      .from(auditLogs)
      .where(eq(auditLogs.actor, testUser.userId));

    expect(logoutEvents).toHaveLength(0);
  });
}); 