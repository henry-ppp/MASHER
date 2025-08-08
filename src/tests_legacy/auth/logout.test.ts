import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/logout/route';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;
type Role = InferModel<typeof roles>;
type NewRole = typeof roles.$inferInsert;

// Mock the JWT module
vi.mock('@/lib/auth/jwt', () => ({
  verifyToken: vi.fn()
}));

// Mock the audit logging utilities
vi.mock('@/utils/withAuditLog', () => ({
  withSimpleAuditLog: vi.fn().mockImplementation(async (operation, user, action, target, details) => {
    try {
      const result = await operation();
      return {
        success: true,
        data: result,
        auditLogged: true,
        duration: 0
      };
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
        auditLogged: true,
        duration: 0
      };
    }
  })
}));

// Mock the logger
vi.mock('@/lib/logger', () => ({
  auditLogger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
  },
  dbLogger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
  }
}));

describe('Logout API', () => {
  let testUser: User;
  let testRole: Role;

  // Helper function to clean up test data
  const cleanupTestData = async () => {
    try {
      if (testUser) {
        await db.delete(roles).where(eq(roles.userId, testUser.id));
        await db.delete(users).where(eq(users.id, testUser.id));
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  };

  // Setup test data before each test
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create a test user for logout
    const newUser: NewUser = {
      ubcEmail: 'test.logout@ubc.ca',
      username: 'testlogout',
      legalFirst: 'Test',
      legalLast: 'Logout',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;

    // Create a role for the test user
    const newRole: NewRole = {
      userId: testUser.id,
      role: 'student',
      assignedBy: null
    };

    const [role] = await db
      .insert(roles)
      .values(newRole)
      .returning();
    testRole = role;
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/auth/logout', () => {
    it('should logout successfully with valid JWT token', async () => {
      const mockUserPayload = {
        id: testUser.id,
        userId: testUser.id,
        email: testUser.ubcEmail,
        username: testUser.username,
        roles: ['student']
      };

      const { verifyToken } = await import('@/lib/auth/jwt');
      vi.mocked(verifyToken).mockResolvedValue(mockUserPayload);

      const request = new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': 'Bearer valid.jwt.token',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.message).toBe('Logged out successfully');
    });

    it('should return 401 for missing JWT token', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.error).toBe('No token provided');
    });

    it('should return 401 for invalid JWT token', async () => {
      const { verifyToken } = await import('@/lib/auth/jwt');
      vi.mocked(verifyToken).mockRejectedValue(new Error('Invalid token'));

      const request = new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': 'Bearer invalid.jwt.token',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.error).toBe('Invalid token');
    });

    it('should handle logout with expired token gracefully', async () => {
      const { verifyToken } = await import('@/lib/auth/jwt');
      vi.mocked(verifyToken).mockRejectedValue(new Error('Token expired'));

      const request = new NextRequest('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'authorization': 'Bearer expired.jwt.token',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.error).toBe('Token expired');
    });
  });
}); 