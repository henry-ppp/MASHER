import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { db } from '@/db';
import { users, roles } from '@/db/schema';
import { GET } from '@/app/api/seed/test-login/route';
import { eq } from 'drizzle-orm';
import { randomUUID } from 'crypto';
import { createHash } from 'crypto';

function sha256(str: string) {
  return createHash('sha256').update(str).digest('hex');
}

let testUserId: string;
let testRoleId: string;

describe('Test Login Seed API Integration Tests', () => {
  beforeAll(async () => {
    testUserId = randomUUID();
    const salt = 'testsalt1234567890';
    const passwordHash = sha256(salt + 'password123');
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: 'admin@ubc.ca',
      username: 'admin',
      legalFirst: 'Admin',
      legalLast: 'User',
      preferredName: 'Admin',
      passwordHash: `${salt}:${passwordHash}`,
      phone: '604-555-0000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      isVerified: true,
      isDeleted: false,
    });
    testRoleId = randomUUID();
    await db.insert(roles).values({
      userId: testUserId,
      role: 'admin',
      assignedBy: testUserId,
    });
  });

  afterAll(async () => {
    await db.delete(roles).where(eq(roles.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
  });

  it('should find admin user and verify password with proper status codes and data formats', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(response.headers.get('content-type')).toContain('application/json');
    expect(data).toHaveProperty('user');
    expect(data).toHaveProperty('roles');
    expect(data).toHaveProperty('passwordTest');
    expect(data).toHaveProperty('totalUsers');
    expect(data).toHaveProperty('totalRoles');
    expect(data.user.email).toBe('admin@ubc.ca');
    expect(data.user.username).toBe('admin');
    expect(data.user.isVerified).toBe(true);
    expect(data.passwordTest.matches).toBe(true);
  });

  it('should return user roles', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.roles).toBeDefined();
    expect(Array.isArray(data.roles)).toBe(true);
    expect(data.roles.length).toBeGreaterThan(0);
    const adminRole = data.roles.find((role: any) => role.role === 'admin');
    expect(adminRole).toBeDefined();
    expect(adminRole.userId).toBe(testUserId);
  });

  it('should return database statistics', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.totalUsers).toBeGreaterThan(0);
    expect(data.totalRoles).toBeGreaterThan(0);
  });

  it('should handle missing admin user gracefully', async () => {
    await db.delete(roles).where(eq(roles.userId, testUserId));
    await db.delete(users).where(eq(users.id, testUserId));
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.error).toBe('Admin user not found');
    expect(data.usersInDB).toBeDefined();
    expect(Array.isArray(data.usersInDB)).toBe(true);
    // Restore admin user for other tests
    const salt = 'testsalt1234567890';
    const passwordHash = sha256(salt + 'password123');
    await db.insert(users).values({
      id: testUserId,
      ubcEmail: 'admin@ubc.ca',
      username: 'admin',
      legalFirst: 'Admin',
      legalLast: 'User',
      preferredName: 'Admin',
      passwordHash: `${salt}:${passwordHash}`,
      phone: '604-555-0000',
      avatarUrl: 'https://api.dicebear.com/7.x/avataaars/svg?seed=admin',
      isVerified: true,
      isDeleted: false,
    });
    await db.insert(roles).values({
      userId: testUserId,
      role: 'admin',
      assignedBy: testUserId,
    });
  });

  it('should verify password hashing algorithm', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    const [salt, storedHash] = data.user.passwordHash.split(':');
    expect(salt).toBeDefined();
    expect(storedHash).toBeDefined();
    expect(salt.length).toBe(18);
    expect(storedHash.length).toBe(64);
    expect(data.passwordTest.matches).toBe(true);
    expect(data.passwordTest.fullTestHash).toBe(storedHash);
    expect(data.passwordTest.fullStoredHash).toBe(storedHash);
  });

  it('should return user details with password hash length', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.user.passwordHashLength).toBeDefined();
    expect(typeof data.user.passwordHashLength).toBe('number');
    expect(data.user.passwordHashLength).toBeGreaterThan(0);
  });

  it('should return truncated hash values in password test', async () => {
    const response = await GET();
    const data = await response.json();
    expect(response.status).toBe(200);
    expect(data.passwordTest.salt).toContain('...');
    expect(data.passwordTest.storedHash).toContain('...');
    expect(data.passwordTest.testHash).toContain('...');
  });
}); 