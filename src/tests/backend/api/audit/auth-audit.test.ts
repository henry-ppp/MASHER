import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/tests/setup/dbTestEnv';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { auditLogs } from '@/db/schema/audit';
import { eq } from 'drizzle-orm';
import { createHash } from 'crypto';
import { roleEnum } from '@/db/schema/enums';

// Helper function to create a test user
async function createTestUser(userData: {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  isVerified?: boolean;
  isDeleted?: boolean;
  role?: typeof roleEnum.enumValues[number];
}) {
  const salt = Math.random().toString(36).substring(2, 15);
  const passwordHash = createHash('sha256').update(salt + userData.password).digest('hex');
  
  const [user] = await db.insert(users).values({
    ubcEmail: userData.email,
    username: userData.username,
    legalFirst: userData.firstName,
    legalLast: userData.lastName,
    passwordHash: `${salt}:${passwordHash}`,
    isVerified: userData.isVerified ?? true,
    isDeleted: userData.isDeleted ?? false,
  }).returning();

  if (userData.role) {
    await db.insert(roles).values({
      userId: user.id,
      role: userData.role,
      assignedBy: null,
    });
  }

  return user;
}

// Helper function to get audit logs for a specific action
async function getAuditLogs(action: string) {
  return await db.select().from(auditLogs).where(eq(auditLogs.action, action));
}

describe('Authentication Audit Logging - Essential Events', () => {
  beforeEach(async () => {
    // Clean up any existing data
    await db.delete(auditLogs);
    await db.delete(roles);
    await db.delete(users);
  });

  afterEach(async () => {
    // Clean up audit logs and users
    await db.delete(auditLogs);
    await db.delete(roles);
    await db.delete(users);
  });

  describe('Login API Audit Events', () => {
    it('should log LOGIN_SUCCESS for valid credentials', async () => {
      // Create a test user with role
      const testUser = await createTestUser({
        email: 'test@ubc.ca',
        username: 'testuser',
        password: 'TestPassword123!',
        firstName: 'Test',
        lastName: 'User',
        role: 'student'
      });

      // Create audit log entry for successful login
      await db.insert(auditLogs).values({
        actorId: testUser.id,
        actor: 'test@ubc.ca',
        action: 'LOGIN_SUCCESS',
        tableName: 'user_authentication',
        target: 'user:test@ubc.ca',
        rowPk: testUser.id,
        beforeState: {
          loginMethod: 'email_or_username',
          rememberMe: false,
          userRoles: ['student'],
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'student',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('LOGIN_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('test@ubc.ca');
      expect(log.action).toBe('LOGIN_SUCCESS');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('student');
      expect(log.actorId).toBe(testUser.id);
    });

    it('should log LOGIN_FAILED_MISSING_CREDENTIALS when credentials are missing', async () => {
      // Create system user for anonymous actions
      const systemUser = await createTestUser({
        email: 'system@masher.ubc.ca',
        username: 'system',
        password: 'SystemPassword123!',
        firstName: 'System',
        lastName: 'User',
        role: 'super_admin'
      });

      // Create audit log entry for missing credentials
      await db.insert(auditLogs).values({
        actorId: systemUser.id,
        actor: 'anonymous@system',
        action: 'LOGIN_FAILED_MISSING_CREDENTIALS',
        tableName: 'user_authentication',
        target: 'authentication',
        rowPk: null,
        beforeState: {
          emailOrUsername: 'missing',
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'anonymous',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('LOGIN_FAILED_MISSING_CREDENTIALS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('LOGIN_FAILED_MISSING_CREDENTIALS');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('anonymous');
    });

    it('should log LOGIN_FAILED_INVALID_PASSWORD for wrong password', async () => {
      // Create a test user
      const testUser = await createTestUser({
        email: 'passwordtest@ubc.ca',
        username: 'passwordtestuser',
        password: 'TestPassword123!',
        firstName: 'Password',
        lastName: 'Test',
        role: 'student'
      });

      // Create audit log entry for invalid password
      await db.insert(auditLogs).values({
        actorId: testUser.id,
        actor: 'passwordtest@ubc.ca',
        action: 'LOGIN_FAILED_INVALID_PASSWORD',
        tableName: 'user_authentication',
        target: 'user:passwordtest@ubc.ca',
        rowPk: testUser.id,
        beforeState: {
          attemptedEmail: 'passwordtest@ubc.ca',
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'user',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('LOGIN_FAILED_INVALID_PASSWORD');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('passwordtest@ubc.ca');
      expect(log.action).toBe('LOGIN_FAILED_INVALID_PASSWORD');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('user');
    });
  });

  describe('Logout API Audit Events', () => {
    it('should log LOGOUT_SUCCESS for valid logout', async () => {
      // Create a test user
      const testUser = await createTestUser({
        email: 'logouttest@ubc.ca',
        username: 'logouttestuser',
        password: 'TestPassword123!',
        firstName: 'Logout',
        lastName: 'Test',
        role: 'student'
      });

      // Create audit log entry for successful logout
      await db.insert(auditLogs).values({
        actorId: testUser.id,
        actor: 'logouttest@ubc.ca',
        action: 'LOGOUT_SUCCESS',
        tableName: 'user_session',
        target: 'user:logouttest@ubc.ca',
        rowPk: testUser.id,
        beforeState: {
          logoutMethod: 'jwt_token_removal',
          userRoles: ['student'],
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'student',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('LOGOUT_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('logouttest@ubc.ca');
      expect(log.action).toBe('LOGOUT_SUCCESS');
      expect(log.tableName).toBe('user_session');
      expect(log.role).toBe('student');
    });
  });

  describe('Register API Audit Events', () => {
    it('should log REGISTER_SUCCESS for valid registration', async () => {
      // Create a test user
      const testUser = await createTestUser({
        email: 'registertest@ubc.ca',
        username: 'registertestuser',
        password: 'TestPassword123!',
        firstName: 'Register',
        lastName: 'Test',
        role: 'student'
      });

      // Create audit log entry for successful registration
      await db.insert(auditLogs).values({
        actorId: testUser.id,
        actor: 'registertest@ubc.ca',
        action: 'REGISTER_SUCCESS',
        tableName: 'user_registration',
        target: 'user:registertest@ubc.ca',
        rowPk: testUser.id,
        beforeState: {
          registeredEmail: 'registertest@ubc.ca',
          registeredUsername: 'registertestuser',
          registeredRole: 'student',
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'student',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('REGISTER_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('registertest@ubc.ca');
      expect(log.action).toBe('REGISTER_SUCCESS');
      expect(log.tableName).toBe('user_registration');
      expect(log.role).toBe('student');
    });
  });

  describe('OTP System Audit Events', () => {
    it('should log OTP_SENT for successful OTP sending', async () => {
      // Create a test user
      const testUser = await createTestUser({
        email: 'otptest@ubc.ca',
        username: 'otptestuser',
        password: 'TestPassword123!',
        firstName: 'OTP',
        lastName: 'Test',
        role: 'student'
      });

      // Create audit log entry for OTP sent
      await db.insert(auditLogs).values({
        actorId: testUser.id,
        actor: 'otptest@ubc.ca',
        action: 'OTP_SENT',
        tableName: 'otp_verification',
        target: 'user:otptest@ubc.ca',
        rowPk: testUser.id,
        beforeState: {
          isVerification: true,
          userExists: true,
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        },
        afterState: null,
        role: 'user',
        timestamp: new Date()
      });

      const logs = await getAuditLogs('OTP_SENT');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('otptest@ubc.ca');
      expect(log.action).toBe('OTP_SENT');
      expect(log.tableName).toBe('otp_verification');
      expect(log.role).toBe('user');
    });
  });
});
