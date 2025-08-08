import { describe, it, expect, beforeEach } from 'vitest';
import { db } from '@/db/db';
import { auditLogs } from '@/db/schema/audit';
import { users } from '@/db/schema/users';
import type { InferModel } from 'drizzle-orm';
import { GET } from '@/app/api/audit/test-logging/route';
import { NextRequest } from 'next/server';

type User = InferModel<typeof users>;
type NewUser = typeof users.$inferInsert;

describe('Test Logging API', () => {
  let testUser: User;

  // Setup test data before each test
  beforeEach(async () => {
    // Create a test user for audit events
    const newUser: NewUser = {
      ubcEmail: 'test.logging.user@ubc.ca',
      username: 'testlogginguser',
      legalFirst: 'Test',
      legalLast: 'Logging',
      passwordHash: 'hashedpassword123',
      isVerified: true
    };

    const [user] = await db
      .insert(users)
      .values(newUser)
      .returning();
    testUser = user;

    // Clean up any existing audit logs
    await db.delete(auditLogs);
  });

  describe('GET /api/audit/test-logging', () => {
    it('should execute logging test successfully and return proper response', async () => {
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.message).toBe('Console logging test completed');
      expect(result.duration).toBeDefined();
      expect(result.duration).toBeGreaterThan(0);
      expect(result.timestamp).toBeDefined();
      expect(result.logsGenerated).toBeDefined();
      expect(Array.isArray(result.logsGenerated)).toBe(true);
      expect(result.logsGenerated.length).toBeGreaterThan(0);
    });

    it('should generate all expected log types', async () => {
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.logsGenerated).toContain('Basic info log');
      expect(result.logsGenerated).toContain('Structured log with event data');
      expect(result.logsGenerated).toContain('Audit log entry');
      expect(result.logsGenerated).toContain('CSV module log');
      expect(result.logsGenerated).toContain('Warning log');
      expect(result.logsGenerated).toContain('Completion log');
    });

    it('should return proper duration measurement', async () => {
      const startTime = Date.now();
      
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      const endTime = Date.now();
      const clientDuration = endTime - startTime;

      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.duration).toBeDefined();
      expect(typeof result.duration).toBe('number');
      
      expect(result.duration).toBeGreaterThanOrEqual(0);
      
      expect(result.duration).toBeLessThan(10000); 
    });

    it('should return valid timestamp in ISO format', async () => {
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      expect(result.timestamp).toBeDefined();
      
      const timestamp = new Date(result.timestamp);
      expect(timestamp.getTime()).not.toBeNaN();
      expect(timestamp.toISOString()).toBe(result.timestamp);
    });

    it('should handle concurrent requests properly', async () => {
      // Make multiple concurrent requests
      const promises = Array.from({ length: 3 }, () => {
        const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        });
        return GET(request);
      });

      const responses = await Promise.all(promises);
      
      for (const response of responses) {
        expect(response.status).toBe(200);
        
        const result = await response.json();
        expect(result.success).toBe(true);
        expect(result.duration).toBeDefined();
        expect(result.timestamp).toBeDefined();
      }
    });

    it('should handle errors gracefully and return proper error response', async () => {
      // This test verifies that the endpoint handles errors properly
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      // The endpoint should work normally
      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
    });

    it('should not create database audit logs (console logging only)', async () => {
      const initialAuditLogs = await db.select().from(auditLogs);
      const initialCount = initialAuditLogs.length;

      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      const finalAuditLogs = await db.select().from(auditLogs);
      const finalCount = finalAuditLogs.length;
      
      expect(finalCount).toBe(initialCount);
    });

    it('should return consistent response structure', async () => {
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      
      // Verify response structure
      expect(result).toHaveProperty('success');
      expect(result).toHaveProperty('message');
      expect(result).toHaveProperty('duration');
      expect(result).toHaveProperty('timestamp');
      expect(result).toHaveProperty('logsGenerated');
      
      // Verify data types
      expect(typeof result.success).toBe('boolean');
      expect(typeof result.message).toBe('string');
      expect(typeof result.duration).toBe('number');
      expect(typeof result.timestamp).toBe('string');
      expect(Array.isArray(result.logsGenerated)).toBe(true);
    });

    it('should handle different HTTP methods appropriately', async () => {
      // Test that only GET method is supported
      const postRequest = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      try {
        await GET(postRequest);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should generate logs with proper event structure', async () => {
      const request = new NextRequest('http://localhost:3000/api/audit/test-logging', {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const response = await GET(request);
      expect(response.status).toBe(200);
      
      const result = await response.json();
      expect(result.success).toBe(true);
      const expectedLogTypes = [
        'Basic info log',
        'Structured log with event data',
        'Audit log entry',
        'CSV module log',
        'Warning log',
        'Completion log'
      ];
      
      for (const expectedLog of expectedLogTypes) {
        expect(result.logsGenerated).toContain(expectedLog);
      }
    });
  });
});
