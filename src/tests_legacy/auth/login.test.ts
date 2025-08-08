import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/login/route';
import { NextRequest } from 'next/server';
import { createHash } from 'crypto';
import { eq } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;
type Role = InferModel<typeof roles>;
type NewRole = typeof roles.$inferInsert;

// Mock the JWT module
vi.mock('@/lib/auth/jwt', () => ({
  generateToken: vi.fn().mockReturnValue('mock.jwt.token')
}));

// Mock the audit logging
vi.mock('@/utils/withAuditLog', () => ({
  withSimpleAuditLog: vi.fn().mockImplementation(async (fn) => {
    return await fn();
  })
}));

describe('Login API', () => {
  let testUser: User;
  let testRole: Role;
  let unverifiedUser: User;
  let deletedUser: User;

  // Helper function to create salted password hash
  function createPasswordHash(password: string): string {
    const salt = 'testsalt123';
    const hash = createHash('sha256').update(salt + password).digest('hex');
    return `${salt}:${hash}`;
  }

  // Helper function to clean up test data
  const cleanupTestData = async () => {
    try {
      // Clean up roles first (respecting foreign keys)
      if (testUser) await db.delete(roles).where(eq(roles.userId, testUser.id));
      if (unverifiedUser) await db.delete(roles).where(eq(roles.userId, unverifiedUser.id));
      if (deletedUser) await db.delete(roles).where(eq(roles.userId, deletedUser.id));
      
      // Clean up users
      if (testUser) await db.delete(users).where(eq(users.id, testUser.id));
      if (unverifiedUser) await db.delete(users).where(eq(users.id, unverifiedUser.id));
      if (deletedUser) await db.delete(users).where(eq(users.id, deletedUser.id));
    } catch (error) {
      // Ignore cleanup errors
    }
  };

  // Setup test data before each test
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create a test user for login
    const newUser: NewUser = {
      ubcEmail: 'test.login@ubc.ca',
      username: 'testlogin',
      legalFirst: 'Test',
      legalLast: 'Login',
      passwordHash: createPasswordHash('testpassword123'),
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

    // Create an unverified user
    const unverifiedUserData: NewUser = {
      ubcEmail: 'unverified.user@ubc.ca',
      username: 'unverifieduser',
      legalFirst: 'Unverified',
      legalLast: 'User',
      passwordHash: createPasswordHash('testpassword123'),
      isVerified: false
    };

    const [unverified] = await db
      .insert(users)
      .values(unverifiedUserData)
      .returning();
    unverifiedUser = unverified;

    // Create a deleted user
    const deletedUserData: NewUser = {
      ubcEmail: 'deleted.login.user@ubc.ca',
      username: 'deletedloginuser',
      legalFirst: 'Deleted',
      legalLast: 'LoginUser',
      passwordHash: createPasswordHash('testpassword123'),
      isVerified: true,
      isDeleted: true
    };

    const [deleted] = await db
      .insert(users)
      .values(deletedUserData)
      .returning();
    deletedUser = deleted;
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/auth/login', () => {
    it('should login successfully with valid email and password', async () => {
      const mockToken = 'mock.jwt.token';
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: testUser.ubcEmail,
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result).toHaveProperty('token');
      expect(result.token).toBe(mockToken);
      expect(result).toHaveProperty('user');
      expect(result.user).toHaveProperty('id');
      expect(result.user.ubcEmail).toBe(testUser.ubcEmail);
      expect(result.user.username).toBe(testUser.username);
    });

    it('should login successfully with valid username and password', async () => {
      const mockToken = 'mock.jwt.token';
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: testUser.username,
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result).toHaveProperty('token');
      expect(result.token).toBe(mockToken);
      expect(result).toHaveProperty('user');
      expect(result.user).toHaveProperty('id');
      expect(result.user.ubcEmail).toBe(testUser.ubcEmail);
      expect(result.user.username).toBe(testUser.username);
    });

    it('should return 400 error when email/username is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email/Username and password are required');
    });

    it('should return 400 error when password is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: testUser.ubcEmail
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email/Username and password are required');
    });

    it('should return 401 error when user does not exist', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: 'nonexistent.user@ubc.ca',
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.error).toBe('Invalid email/username or password');
    });

    it('should return 401 error when password is incorrect', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: testUser.ubcEmail,
          password: 'wrongpassword'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(401);
      
      const result = await response.json();
      expect(result.error).toBe('Invalid email/username or password');
    });

    it('should return 403 error when user is not verified', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: unverifiedUser.ubcEmail,
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.error).toBe('Please verify your email before logging in');
    });

    it('should return 403 error when user account is deactivated', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: deletedUser.ubcEmail,
          password: 'testpassword123'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.error).toBe('Your account has been deactivated. Please contact an administrator.');
    });

    it('should handle rememberMe option', async () => {
      const mockToken = 'mock.jwt.token';
      const request = new NextRequest('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          emailOrUsername: testUser.ubcEmail,
          password: 'testpassword123',
          rememberMe: true
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result).toHaveProperty('token');
      expect(result.token).toBe(mockToken);
      expect(result).toHaveProperty('user');
    });
  });
}); 