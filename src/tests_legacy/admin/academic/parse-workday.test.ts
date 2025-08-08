import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { NextRequest } from 'next/server';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { generateToken } from '@/lib/auth/jwt';
import { POST } from '@/app/api/admin/academic/parse-workday/route';
import { eq, inArray, and } from 'drizzle-orm';

describe('Admin Academic Parse Workday API', () => {
  let adminUserId: string;
  const testDataIds = {
    users: [] as string[],
    roles: [] as { userId: string; role: string }[],
  };

  const cleanupTestData = async () => {
    if (testDataIds.roles.length > 0) {
      for (const role of testDataIds.roles) {
        await db.delete(roles).where(and(eq(roles.userId, role.userId), eq(roles.role, role.role as any)));
      }
    }
    if (testDataIds.users.length > 0) {
      await db.delete(users).where(inArray(users.id, testDataIds.users));
    }
  };

  beforeEach(async () => {
    await cleanupTestData();

    // Create admin user
    const adminData = {
      email: `admin${Math.random().toString(36).substring(2, 8)}@ubc.ca`,
      username: `admin${Math.random().toString(36).substring(2, 8)}`,
      firstName: 'Admin',
      lastName: 'User',
    };

    const [adminUser] = await db.insert(users).values({
      ubcEmail: adminData.email,
      username: adminData.username,
      legalFirst: adminData.firstName,
      legalLast: adminData.lastName,
      passwordHash: 'hash',
      isVerified: true,
    }).returning();
    adminUserId = adminUser.id;
    testDataIds.users.push(adminUserId);

    // Create admin role
    await db.insert(roles).values({
      userId: adminUser.id,
      role: 'admin',
      assignedBy: adminUser.id,
    });
    testDataIds.roles.push({ userId: adminUser.id, role: 'admin' });
  });

  afterEach(async () => {
    await cleanupTestData();
  });

  describe('POST /api/admin/academic/parse-workday', () => {
    it('should parse workday CSV data successfully', async () => {
      const csvData = [
        {
          'View Course Section': 'CPSC_O 110-001 - Computation, Programs, and Programming',
          'Course Type': 'course',
          'Academic Period': '2025-26-W1',
          'Academic Period Name': 'Winter Term 1',
          'Start Date': '2025-01-06',
          'End Date': '2025-04-11',
          'Description': 'Introduction to systematic computational problem solving',
          'Seats': '100',
          'Status': 'open',
          'Syllabus URL': 'https://example.com/syllabus',
          'Day of Week': 'Monday',
          'Start Time': '09:00 AM',
          'End Time': '10:00 AM',
        },
      ];

      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toBeDefined();
      expect(Array.isArray(data.bulkData)).toBe(true);
      expect(data.bulkData.length).toBeGreaterThan(0);
      expect(data.summary).toBeDefined();
    });

    it('should return 401 for missing authentication', async () => {
      const csvData = [
        {
          'View Course Section': 'CPSC_O 110-001 - Test Course',
        },
      ];

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(401);
      expect(data.message).toBe('Unauthorized');
    });

    it('should return 400 for missing CSV data', async () => {
      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('CSV data must be an array');
    });

    it('should return 400 for invalid CSV data format', async () => {
      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData: 'invalid' }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(400);
      expect(data.message).toBe('CSV data must be an array');
    });

    it('should handle empty CSV data', async () => {
      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData: [] }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toEqual([]);
      expect(data.summary).toBeDefined();
    });

    it('should handle CSV data with missing optional fields', async () => {
      const csvData = [
        {
          'View Course Section': 'MATH_O 100-001 - Calculus I',
          'Course Type': 'course',
          'Academic Period': '2025-26-W1',
          'Start Date': '2025-01-06',
          'End Date': '2025-04-11',
          'Seats': '150',
        },
      ];

      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toBeDefined();
      expect(data.summary).toBeDefined();
    });

    it('should handle CSV data with different time formats', async () => {
      const csvData = [
        {
          'View Course Section': 'PHYS_O 101-001 - Physics I',
          'Course Type': 'course',
          'Academic Period': '2025-26-W1',
          'Start Date': '2025-01-06',
          'End Date': '2025-04-11',
          'Seats': '80',
          'Day of Week': 'Tuesday',
          'Start Time': '14:30',
          'End Time': '15:30',
        },
      ];

      const authToken = generateToken({ 
        roles: ['admin'], 
        id: adminUserId, 
        userId: adminUserId, 
        email: 'admin@ubc.ca', 
        username: 'admin', 
        rememberMe: false 
      }, false);

      const request = new NextRequest('http://localhost:3000/api/admin/academic/parse-workday', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ csvData }),
      });

      const response = await POST(request);
      const data = await response.json();

      expect(response.status).toBe(200);
      expect(data.bulkData).toBeDefined();
      expect(data.summary).toBeDefined();
    });
  });
});
