import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/forgot-password/route';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

// Mock the Redis module
vi.mock('@/lib/redis', () => ({
  storeOTP: vi.fn()
}));

// Mock the audit logging
vi.mock('@/utils/withAuditLog', () => ({
  withSimpleAuditLog: vi.fn().mockImplementation(async (fn) => {
    return await fn();
  })
}));

describe('Forgot Password API', () => {
  let testUser: User;
  let deletedUser: User;

  // Helper function to clean up test data
  const cleanupTestData = async () => {
    try {
      if (testUser) await db.delete(users).where(eq(users.id, testUser.id));
      if (deletedUser) await db.delete(users).where(eq(users.id, deletedUser.id));
    } catch (error) {
      // Ignore cleanup errors
    }
  };

  // Setup test data before each test
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create a test user for password reset
    const newUser: NewUser = {
      ubcEmail: 'test.forgot.password@ubc.ca',
      username: 'testforgotpassword',
      legalFirst: 'Test',
      legalLast: 'ForgotPassword',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;

    // Create a deleted user for testing deactivated accounts
    const deletedUserData: NewUser = {
      ubcEmail: 'deleted.user@ubc.ca',
      username: 'deleteduser',
      legalFirst: 'Deleted',
      legalLast: 'User',
      passwordHash: 'hashedpassword123',
      isVerified: true,
      isDeleted: true
    };

    const [deleted] = await db
      .insert(users)
      .values(deletedUserData)
      .returning();
    deletedUser = deleted;

    // Reset environment to development
    vi.stubEnv('NODE_ENV', 'development');
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/auth/forgot-password', () => {
    it('should send password reset instructions when user exists', async () => {
      const { storeOTP } = await import('@/lib/redis');
      vi.mocked(storeOTP).mockResolvedValue(undefined);

      const request = new NextRequest('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.message).toBe('If an account exists with this email, you will receive password reset instructions');
      expect(result.resetToken).toBeDefined();
      expect(typeof result.resetToken).toBe('string');
    });

    it('should return success even when user does not exist (security)', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({ email: 'nonexistent.user@ubc.ca' }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.message).toBe('If an account exists with this email, you will receive password reset instructions');
      expect(result.resetToken).toBeUndefined(); // No token for non-existent user
    });

    it('should return 400 for missing email', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email is required');
    });

    it('should return 400 for invalid email format', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({ email: 'invalid-email' }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Invalid email format');
    });

    it('should handle deactivated accounts gracefully', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/forgot-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({ email: deletedUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.message).toBe('If an account exists with this email, you will receive password reset instructions');
      // Should not return a reset token for deactivated accounts
      expect(result.resetToken).toBeUndefined();
    });
  });
}); 