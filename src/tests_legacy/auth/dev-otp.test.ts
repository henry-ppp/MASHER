import { describe, it, expect, beforeEach, vi } from 'vitest';
import { db } from '@/db/db';
import { users } from '@/db/schema/users';
import type { InferModel } from 'drizzle-orm';
import { POST } from '@/app/api/auth/dev-otp/route';
import { NextRequest } from 'next/server';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

// Mock the Redis module
vi.mock('@/lib/redis', () => ({
  getOTP: vi.fn()
}));

describe('Dev OTP API', () => {
  let testUser: User;

  // Setup test data before each test
  beforeEach(async () => {
    // Create a test user for OTP testing
    const newUser: NewUser = {
      ubcEmail: 'test.dev.otp@ubc.ca',
      username: 'testdevotp',
      legalFirst: 'Test',
      legalLast: 'DevOTP',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;

    // Reset environment to development
    vi.stubEnv('NODE_ENV', 'development');
  });

  describe('POST /api/auth/dev-otp', () => {
    it('should return OTP when user exists and environment is development', async () => {
      const mockOTP = '123456';
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockResolvedValue(mockOTP);

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.otp).toBe(mockOTP);
    });

    it('should return 404 when no OTP is found', async () => {
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockResolvedValue(null);

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(404);
      
      const result = await response.json();
      expect(result.error).toBe('No OTP found for this email. Please request a new OTP.');
    });

    it('should return 403 when not in development environment', async () => {
      vi.stubEnv('NODE_ENV', 'production');

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.error).toBe('This endpoint is only available in development mode');
    });

    it('should return 400 error when email is missing', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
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
      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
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
      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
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

    it('should handle malformed JSON request', async () => {
      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: 'invalid json {',
      });

      const response = await POST(request);
      expect(response.status).toBe(500);
      
      const result = await response.json();
      expect(result.error).toBe('Failed to get OTP');
    });

    it('should handle Redis errors gracefully', async () => {
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockRejectedValue(new Error('Redis connection failed'));

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(500);
      
      const result = await response.json();
      expect(result.error).toBe('Failed to get OTP');
    });

    it('should handle different UBC email formats', async () => {
      const mockOTP = '654321';
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockResolvedValue(mockOTP);

      // Test with different UBC email formats
      const testEmails = [
        'student.test@ubc.ca',
        'faculty.test@ubc.ca',
        'staff.test@ubc.ca',
        'test.user@ubc.ca'
      ];

      for (const email of testEmails) {
        const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email }),
        });

        const response = await POST(request);
        expect(response.status).toBe(200);
        
        const result = await response.json();
        expect(result.otp).toBe(mockOTP);
      }
    });

    it('should handle concurrent requests properly', async () => {
      const mockOTP = '789012';
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockResolvedValue(mockOTP);

      // Make multiple concurrent requests
      const promises = Array.from({ length: 3 }, () => {
        const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: testUser.ubcEmail }),
        });
        return POST(request);
      });

      const responses = await Promise.all(promises);
      
      // All requests should succeed
      for (const response of responses) {
        expect(response.status).toBe(200);
        
        const result = await response.json();
        expect(result.otp).toBe(mockOTP);
      }
    });

    it('should return consistent response structure', async () => {
      const mockOTP = '345678';
      const { getOTP } = await import('@/lib/redis');
      vi.mocked(getOTP).mockResolvedValue(mockOTP);

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      
      // Verify response structure
      expect(result).toHaveProperty('otp');
      expect(typeof result.otp).toBe('string');
      expect(result.otp.length).toBeGreaterThan(0);
    });

    it('should handle test environment correctly', async () => {
      vi.stubEnv('NODE_ENV', 'test');

      const request = new NextRequest('http://localhost:3000/api/auth/dev-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email: testUser.ubcEmail }),
      });

      const response = await POST(request);
      expect(response.status).toBe(403);
      
      const result = await response.json();
      expect(result.error).toBe('This endpoint is only available in development mode');
    });
  });
}); 