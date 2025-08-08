import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/register/route';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;
type Role = InferModel<typeof roles>;
type NewRole = typeof roles.$inferInsert;

// Mock the password validation module
vi.mock('@/lib/passwordValidation', () => ({
  validatePassword: vi.fn(),
  validatePasswordConfirmation: vi.fn()
}));

// Mock the audit logging
vi.mock('@/utils/withAuditLog', () => ({
  withSimpleAuditLog: vi.fn().mockImplementation(async (fn) => {
    return await fn();
  })
}));

describe('Register API', () => {
  let existingUser: User;

  // Helper function to clean up test data
  const cleanupTestData = async () => {
    try {
      if (existingUser) {
        await db.delete(roles).where(eq(roles.userId, existingUser.id));
        await db.delete(users).where(eq(users.id, existingUser.id));
      }
    } catch (error) {
      // Ignore cleanup errors
    }
  };

  // Setup test data before each test
  beforeEach(async () => {
    // Clean up any existing test data
    await cleanupTestData();

    // Create an existing user for duplicate testing
    const newUser: NewUser = {
      ubcEmail: 'existing.user@ubc.ca',
      username: 'existinguser',
      legalFirst: 'Existing',
      legalLast: 'User',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    existingUser = user;
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/auth/register', () => {
    it('should register user successfully with valid data', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ isValid: true });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(true);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'new.user@ubc.ca',
          username: 'newuser',
          first: 'New',
          last: 'User',
          password: 'SecurePassword123!',
          confirmPassword: 'SecurePassword123!',
          role: 'student'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.ok).toBe(true);

      // Verify user was created in database
      const createdUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.ubcEmail, 'new.user@ubc.ca')
      });
      expect(createdUser).toBeDefined();
      expect(createdUser?.username).toBe('newuser');
      expect(createdUser?.legalFirst).toBe('New');
      expect(createdUser?.legalLast).toBe('User');
      expect(createdUser?.isVerified).toBe(true);

      // Verify role was assigned
      const userRole = await db.query.roles.findFirst({
        where: (roles, { eq }) => eq(roles.userId, createdUser!.id)
      });
      expect(userRole).toBeDefined();
      expect(userRole?.role).toBe('student');
    });

    it('should register user with default student role when role is not specified', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ isValid: true });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(true);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'default.role@ubc.ca',
          username: 'defaultrole',
          first: 'Default',
          last: 'Role',
          password: 'SecurePassword123!',
          confirmPassword: 'SecurePassword123!'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.ok).toBe(true);

      // Verify user was created with default student role
      const createdUser = await db.query.users.findFirst({
        where: (users, { eq }) => eq(users.ubcEmail, 'default.role@ubc.ca')
      });
      expect(createdUser).toBeDefined();

      const userRole = await db.query.roles.findFirst({
        where: (roles, { eq }) => eq(roles.userId, createdUser!.id)
      });
      expect(userRole).toBeDefined();
      expect(userRole?.role).toBe('student');
    });

    it('should return 400 for missing required fields', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'incomplete@ubc.ca',
          // Missing username, first, last, password, confirmPassword
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should return 400 for duplicate email', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ isValid: true });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(true);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: existingUser.ubcEmail, // Use existing user's email
          username: 'duplicateuser',
          first: 'Duplicate',
          last: 'User',
          password: 'SecurePassword123!',
          confirmPassword: 'SecurePassword123!',
          role: 'student'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should return 400 for duplicate username', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ isValid: true });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(true);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'different@ubc.ca',
          username: existingUser.username, // Use existing user's username
          first: 'Duplicate',
          last: 'User',
          password: 'SecurePassword123!',
          confirmPassword: 'SecurePassword123!',
          role: 'student'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should return 400 for password validation failure', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ 
        isValid: false, 
        errors: ['Password must be at least 8 characters long'] 
      });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(true);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'password.test@ubc.ca',
          username: 'passwordtest',
          first: 'Password',
          last: 'Test',
          password: 'weak',
          confirmPassword: 'weak',
          role: 'student'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });

    it('should return 400 for password confirmation mismatch', async () => {
      const { validatePassword, validatePasswordConfirmation } = await import('@/lib/passwordValidation');
      vi.mocked(validatePassword).mockResolvedValue({ isValid: true });
      vi.mocked(validatePasswordConfirmation).mockReturnValue(false);

      const request = new NextRequest('http://localhost:3000/api/auth/register', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'user-agent': 'Test Browser',
          'x-forwarded-for': '127.0.0.1'
        },
        body: JSON.stringify({
          email: 'mismatch@ubc.ca',
          username: 'mismatch',
          first: 'Password',
          last: 'Mismatch',
          password: 'SecurePassword123!',
          confirmPassword: 'DifferentPassword123!',
          role: 'student'
        }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBeDefined();
    });
  });
}); 