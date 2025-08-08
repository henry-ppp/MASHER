import { describe, it, expect } from 'vitest';
import { GET, POST } from '@/app/api/admin/courses/route';
import { generateToken } from '@/lib/auth/jwt';
import { eq } from 'drizzle-orm';
import { courses } from '@/db/schema/academic';
import { db } from '@/db/db';

describe('Admin Courses API', () => {
  let adminToken: string;

  beforeAll(() => {
    adminToken = generateToken({
      id: 'admin-id',
      userId: 'admin-id',
      email: 'admin@ubc.ca',
      username: 'admin',
      roles: ['admin'],
      rememberMe: false
    }, false);
  });

  // Auth test: This should reject GET if no token is provided
  it('should reject GET without token', async () => {
    const req = { headers: { get: () => null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(401);
  });

  // This part should allow GET with valid admin token
  it('should allow GET with valid admin token', async () => {
    const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(200);
  });

  // Validation test: This hould reject POST if required fields are missing
  it('should reject POST with missing fields', async () => {
    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
      json: async () => ({ subject: 'CPSC' }) // missing number, title
    } as any;
    const response = await POST(req);
    expect(response.status).toBe(400);
  });

  // Auth test: Makes sure to reject GET with a non-admin token
  it('should reject GET with non-admin token', async () => {
    const userToken = generateToken({
      id: 'user-id',
      userId: 'user-id',
      email: 'user@ubc.ca',
      username: 'user',
      roles: ['student'],
      rememberMe: false
    }, false);
    
    const req = { headers: { get: (name: string) => name === 'authorization' ? `Bearer ${userToken}` : null } } as any;
    const response = await GET(req);
    expect(response.status).toBe(401);
  });

  // Happy path: Should allow POST with valid admin token and valid data
  it('should allow POST with valid admin token and valid data', async () => {
    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
      json: async () => ({ subject: 'CPSC', number: '101', title: 'Intro to CS', description: 'Test' })
    } as any;
    const response = await POST(req);
    expect(response.status).toBe(201);
  });

  // Auth test: This should reject POST if no token is provided
  it('should reject POST without token', async () => {
    const req = {
      headers: { get: () => null },
      json: async () => ({ subject: 'CPSC', number: '101', title: 'Intro to CS' })
    } as any;
    const response = await POST(req);
    expect(response.status).toBe(401);
  });

  // Auth test: This should reject POST with a non-admin token
  it('should reject POST with non-admin token', async () => {
    const userToken = generateToken({
      id: 'user-id',
      userId: 'user-id',
      email: 'user@ubc.ca',
      username: 'user',
      roles: ['student'],
      rememberMe: false
    }, false);
    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${userToken}` : null },
      json: async () => ({ subject: 'CPSC', number: '101', title: 'Intro to CS' })
    } as any;
    const response = await POST(req);
    expect(response.status).toBe(401);
  });

  // Error/constraint test: This part should handle duplicate course creation gracefully
  it('should handle duplicate course creation gracefully', async () => {
    const req1 = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
      json: async () => ({ subject: 'CPSC', number: '101', title: 'Intro to CS' })
    } as any;
    const req2 = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
      json: async () => ({ subject: 'CPSC', number: '101', title: 'Intro to CS' })
    } as any;
    await POST(req1); // First should succeed
    const response = await POST(req2); // Second should fail
    expect(response.status).toBe(409); 
  });

  // After a successful POST, we need to verify that the course is in the DB
  it('should create a course and verify it exists in the DB', async () => {
    const payload = { subject: 'CPSC', number: '123', title: 'Test', description: 'Test desc' };
    const req = {
      headers: { get: (name: string) => name === 'authorization' ? `Bearer ${adminToken}` : null },
      json: async () => payload
    } as any;
    const response = await POST(req);
    expect(response.status).toBe(201);
    const data = await response.json();
    expect(data.subject).toBe('CPSC');
    // Query DB to verify
    const [dbCourse] = await db.select().from(courses).where(eq(courses.id, data.id));
    expect(dbCourse).toBeDefined();
    // Cleanup
    await db.delete(courses).where(eq(courses.id, data.id));
  });
});