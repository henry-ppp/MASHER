import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/db';
import { users } from '@/db/schema/users';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/check-user/route';
import { NextRequest } from 'next/server';
import { eq } from 'drizzle-orm';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

describe('Check User API', () => {
  let testUser: User;

  // Helper function to clean up test data
  const cleanupTestData = async () => {
    try {
      if (testUser) {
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

    // Create a test user for existence checking
    const newUser: NewUser = {
      ubcEmail: 'test.check.user@ubc.ca',
      username: 'testcheckuser',
      legalFirst: 'Test',
      legalLast: 'Check',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/auth/check-user', () => {
    it('should return true when user exists', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.exists).toBe(true);
    });

    it('should return false when user does not exist', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: 'nonexistent.user@ubc.ca' }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.exists).toBe(false);
    });

    it('should return 400 error when email is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email is required');
    });

    it('should return 400 error when email is empty string', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: '' }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email is required');
    });

    it('should return 400 error when email is null', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: null }),
      });

      const response = await POST(request);
      expect(response.status).toBe(400);
      
      const result = await response.json();
      expect(result.error).toBe('Email is required');
    });

    it('should handle case-insensitive email matching', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/check-user', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail.toUpperCase() }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.exists).toBe(true);
    });
  });
}); 