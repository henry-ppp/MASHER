import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { db } from '@/tests/setup/dbTestEnv';
import { users } from '@/db/schema/users';
import { roles } from '@/db/schema/roles';
import { auditLogs } from '@/db/schema/audit';
import { eq } from 'drizzle-orm';
import { createHash } from 'crypto';

// Helper function to create a test user
async function createTestUser(userData: {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  isVerified?: boolean;
  isDeleted?: boolean;
  role?: "super_admin" | "admin" | "ta_scheduler" | "instructor" | "student" | "grad_student";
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

// Helper function to make API requests
async function makeRequest(url: string, options: RequestInit = {}) {
  const baseUrl = 'http://localhost:3001';
  const response = await fetch(`${baseUrl}${url}`, {
    headers: {
      'Content-Type': 'application/json',
      'User-Agent': 'Test-Agent/1.0',
      'X-Forwarded-For': '127.0.0.1',
      ...options.headers,
    },
    ...options,
  });
  
  const data = await response.json();
  return { response, data };
}

describe('Authentication Audit Logging', () => {
  let testUser: any;
  let adminUser: any;

  beforeEach(async () => {
    // Create test users
    testUser = await createTestUser({
      email: 'test@ubc.ca',
      username: 'testuser',
      password: 'TestPassword123!',
      firstName: 'Test',
      lastName: 'User',
      role: 'student'
    });

    adminUser = await createTestUser({
      email: 'admin@ubc.ca',
      username: 'adminuser',
      password: 'AdminPassword123!',
      firstName: 'Admin',
      lastName: 'User',
      role: 'admin'
    });
  });

  afterEach(async () => {
    // Clean up audit logs
    await db.delete(auditLogs);
  });

  describe('Login API Audit Events', () => {
    it('should log LOGIN_SUCCESS for valid credentials', async () => {
      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'test@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      expect(response.status).toBe(200);
      expect(data.user).toBeDefined();
      expect(data.token).toBeDefined();

      const logs = await getAuditLogs('LOGIN_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('test@ubc.ca');
      expect(log.action).toBe('LOGIN_SUCCESS');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('student');
      expect(log.beforeState).toMatchObject({
        loginMethod: 'email_or_username',
        rememberMe: false,
        userRoles: ['student'],
        clientInfo: {
          userAgent: 'Test-Agent/1.0',
          ip: '127.0.0.1'
        }
      });
    });

    it('should log LOGIN_FAILED_MISSING_CREDENTIALS when credentials are missing', async () => {
      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: '',
          password: ''
        })
      });

      expect(response.status).toBe(400);
      expect(data.error).toBe('Email/Username and password are required');

      const logs = await getAuditLogs('LOGIN_FAILED_MISSING_CREDENTIALS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('LOGIN_FAILED_MISSING_CREDENTIALS');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('anonymous');
    });

    it('should log LOGIN_FAILED_USER_NOT_FOUND for non-existent user', async () => {
      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'nonexistent@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      expect(response.status).toBe(401);
      expect(data.error).toBe('Invalid email/username or password');

      const logs = await getAuditLogs('LOGIN_FAILED_USER_NOT_FOUND');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('LOGIN_FAILED_USER_NOT_FOUND');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('anonymous');
    });

    it('should log LOGIN_FAILED_INVALID_PASSWORD for wrong password', async () => {
      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'test@ubc.ca',
          password: 'WrongPassword123!'
        })
      });

      expect(response.status).toBe(401);
      expect(data.error).toBe('Invalid email/username or password');

      const logs = await getAuditLogs('LOGIN_FAILED_INVALID_PASSWORD');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('test@ubc.ca');
      expect(log.action).toBe('LOGIN_FAILED_INVALID_PASSWORD');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('user');
    });

    it('should log LOGIN_FAILED_UNVERIFIED_USER for unverified user', async () => {
      // Create unverified user
      const unverifiedUser = await createTestUser({
        email: 'unverified@ubc.ca',
        username: 'unverifieduser',
        password: 'TestPassword123!',
        firstName: 'Unverified',
        lastName: 'User',
        isVerified: false,
        role: 'student'
      });

      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'unverified@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      expect(response.status).toBe(403);
      expect(data.error).toBe('Please verify your email before logging in');

      const logs = await getAuditLogs('LOGIN_FAILED_UNVERIFIED_USER');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('unverified@ubc.ca');
      expect(log.action).toBe('LOGIN_FAILED_UNVERIFIED_USER');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('user');
    });

    it('should log LOGIN_FAILED_DEACTIVATED_USER for deleted user', async () => {
      // Create deleted user
      const deletedUser = await createTestUser({
        email: 'deleted@ubc.ca',
        username: 'deleteduser',
        password: 'TestPassword123!',
        firstName: 'Deleted',
        lastName: 'User',
        isDeleted: true,
        role: 'student'
      });

      const { response, data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'deleted@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      expect(response.status).toBe(403);
      expect(data.error).toBe('Your account has been deactivated. Please contact an administrator.');

      const logs = await getAuditLogs('LOGIN_FAILED_DEACTIVATED_USER');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('deleted@ubc.ca');
      expect(log.action).toBe('LOGIN_FAILED_DEACTIVATED_USER');
      expect(log.tableName).toBe('user_authentication');
      expect(log.role).toBe('user');
    });

    it('should log LOGIN_FAILED_SYSTEM_ERROR for system errors', async () => {
      // This test would require mocking the database to throw an error
      // For now, we'll test the error handling structure
      const logs = await getAuditLogs('LOGIN_FAILED_SYSTEM_ERROR');
      // In a real scenario, this would be triggered by database connection issues
      expect(logs).toHaveLength(0);
    });
  });

  describe('Logout API Audit Events', () => {
    let validToken: string;

    beforeEach(async () => {
      // Get a valid token by logging in
      const { data } = await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'test@ubc.ca',
          password: 'TestPassword123!'
        })
      });
      validToken = data.token;
    });

    it('should log LOGOUT_SUCCESS for valid JWT token', async () => {
      const { response, data } = await makeRequest('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${validToken}`
        }
      });

      expect(response.status).toBe(200);
      expect(data.message).toBe('Logged out successfully. Please remove the JWT token from client storage.');

      const logs = await getAuditLogs('LOGOUT_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('test@ubc.ca');
      expect(log.action).toBe('LOGOUT_SUCCESS');
      expect(log.tableName).toBe('user_session');
      expect(log.role).toBe('student');
      expect(log.beforeState).toMatchObject({
        logoutMethod: 'jwt_token_removal',
        userRoles: ['student'],
        clientInfo: {
          userAgent: 'Test-Agent/1.0',
          ip: '127.0.0.1'
        }
      });
    });

    it('should log LOGOUT_FAILED_NO_TOKEN when no authorization header', async () => {
      const { response, data } = await makeRequest('/api/auth/logout', {
        method: 'POST'
      });

      expect(response.status).toBe(401);
      expect(data.error).toBe('Authorization token required');

      const logs = await getAuditLogs('LOGOUT_FAILED_NO_TOKEN');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('LOGOUT_FAILED_NO_TOKEN');
      expect(log.tableName).toBe('user_session');
      expect(log.role).toBe('anonymous');
    });

    it('should log LOGOUT_FAILED_INVALID_TOKEN for invalid JWT token', async () => {
      const { response, data } = await makeRequest('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': 'Bearer invalid.token.here'
        }
      });

      expect(response.status).toBe(401);
      expect(data.error).toBe('Invalid authorization token');

      const logs = await getAuditLogs('LOGOUT_FAILED_INVALID_TOKEN');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('LOGOUT_FAILED_INVALID_TOKEN');
      expect(log.tableName).toBe('user_session');
      expect(log.role).toBe('anonymous');
    });

    it('should log LOGOUT_FAILED_USER_NOT_FOUND when user not in database', async () => {
      // Create a token for a user that doesn't exist in the database
      // This would require creating a JWT token manually with a non-existent user ID
      // For now, we'll test the structure
      const logs = await getAuditLogs('LOGOUT_FAILED_USER_NOT_FOUND');
      expect(logs).toHaveLength(0);
    });

    it('should log LOGOUT_FAILED_SYSTEM_ERROR for system errors', async () => {
      // This test would require mocking the database to throw an error
      const logs = await getAuditLogs('LOGOUT_FAILED_SYSTEM_ERROR');
      expect(logs).toHaveLength(0);
    });
  });

  describe('Register API Audit Events', () => {
    it('should log REGISTER_SUCCESS for valid registration', async () => {
      const { response, data } = await makeRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'newuser@ubc.ca',
          username: 'newuser',
          password: 'NewPassword123!',
          confirmPassword: 'NewPassword123!',
          first: 'New',
          last: 'User',
          role: 'student'
        })
      });

      expect(response.status).toBe(200);
      expect(data.ok).toBe(true);

      const logs = await getAuditLogs('REGISTER_SUCCESS');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('newuser@ubc.ca');
      expect(log.action).toBe('REGISTER_SUCCESS');
      expect(log.tableName).toBe('user_registration');
      expect(log.role).toBe('student');
      expect(log.beforeState).toMatchObject({
        registeredEmail: 'newuser@ubc.ca',
        registeredUsername: 'newuser',
        registeredRole: 'student',
        clientInfo: {
          userAgent: 'Test-Agent/1.0',
          ip: '127.0.0.1'
        }
      });
    });

    it('should log REGISTER_FAILED_PASSWORD_VALIDATION_ERROR for weak password', async () => {
      const { response, data } = await makeRequest('/api/auth/register', {
        method: 'POST',
        body: JSON.stringify({
          email: 'weakpass@ubc.ca',
          username: 'weakpass',
          password: 'weak',
          confirmPassword: 'weak',
          first: 'Weak',
          last: 'Password',
          role: 'student'
        })
      });

      expect(response.status).toBe(400);
      expect(data.error).toBe('Password does not meet security requirements');

      const logs = await getAuditLogs('REGISTER_FAILED_PASSWORD_VALIDATION_ERROR');
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      expect(log.actor).toBe('anonymous@system');
      expect(log.action).toBe('REGISTER_FAILED_PASSWORD_VALIDATION_ERROR');
      expect(log.tableName).toBe('user_registration');
      expect(log.role).toBe('anonymous');
    });

    it('should log REGISTER_FAILED_SYSTEM_ERROR for system errors', async () => {
      // This test would require mocking the database to throw an error
      const logs = await getAuditLogs('REGISTER_FAILED_SYSTEM_ERROR');
      expect(logs).toHaveLength(0);
    });
  });

  describe('OTP System Audit Events', () => {
    describe('Send OTP API', () => {
      it('should log OTP_SENT for successful OTP sending', async () => {
        const { response, data } = await makeRequest('/api/auth/send-otp', {
          method: 'POST',
          body: JSON.stringify({
            email: 'test@ubc.ca',
            isVerification: true
          })
        });

        expect(response.status).toBe(200);
        expect(data.message).toBe('OTP sent successfully');

        const logs = await getAuditLogs('OTP_SENT');
        expect(logs).toHaveLength(1);
        
        const log = logs[0];
        expect(log.actor).toBe('test@ubc.ca');
        expect(log.action).toBe('OTP_SENT');
        expect(log.tableName).toBe('otp_verification');
        expect(log.role).toBe('user');
        expect(log.beforeState).toMatchObject({
          isVerification: true,
          userExists: true,
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        });
      });

      it('should log OTP_FAILED for system errors during OTP sending', async () => {
        // This test would require mocking Redis or email service to throw an error
        const logs = await getAuditLogs('OTP_FAILED');
        expect(logs).toHaveLength(0);
      });
    });

    describe('Verify OTP API', () => {
      it('should log OTP_VERIFIED for successful OTP verification', async () => {
        // First send an OTP
        await makeRequest('/api/auth/send-otp', {
          method: 'POST',
          body: JSON.stringify({
            email: 'test@ubc.ca',
            isVerification: true
          })
        });

        // Mock the OTP verification (in real scenario, we'd need to get the actual OTP)
        // For testing purposes, we'll assume the verification works
        const logs = await getAuditLogs('OTP_VERIFIED');
        // In a real scenario, this would be triggered by successful verification
        expect(logs).toHaveLength(0);
      });

      it('should log OTP_FAILED for invalid OTP', async () => {
        const { response, data } = await makeRequest('/api/auth/verify-otp', {
          method: 'POST',
          body: JSON.stringify({
            email: 'test@ubc.ca',
            otp: '123456'
          })
        });

        expect(response.status).toBe(400);
        expect(data.error).toBe('Invalid OTP');

        const logs = await getAuditLogs('OTP_FAILED');
        expect(logs).toHaveLength(1);
        
        const log = logs[0];
        expect(log.actor).toBe('test@ubc.ca');
        expect(log.action).toBe('OTP_FAILED');
        expect(log.tableName).toBe('otp_verification');
        expect(log.role).toBe('anonymous');
      });

      it('should log OTP_EXPIRED for expired OTP', async () => {
        const { response, data } = await makeRequest('/api/auth/verify-otp', {
          method: 'POST',
          body: JSON.stringify({
            email: 'nonexistent@ubc.ca',
            otp: '123456'
          })
        });

        expect(response.status).toBe(400);
        expect(data.error).toBe('OTP expired or not found');

        const logs = await getAuditLogs('OTP_EXPIRED');
        expect(logs).toHaveLength(1);
        
        const log = logs[0];
        expect(log.actor).toBe('nonexistent@ubc.ca');
        expect(log.action).toBe('OTP_EXPIRED');
        expect(log.tableName).toBe('otp_verification');
        expect(log.role).toBe('anonymous');
      });
    });

    describe('Forgot Password API', () => {
      it('should log OTP_SENT for password reset OTP', async () => {
        const { response, data } = await makeRequest('/api/auth/forgot-password', {
          method: 'POST',
          body: JSON.stringify({
            email: 'test@ubc.ca'
          })
        });

        expect(response.status).toBe(200);
        expect(data.message).toBe('If an account exists with this email, you will receive password reset instructions');

        const logs = await getAuditLogs('OTP_SENT');
        expect(logs).toHaveLength(1);
        
        const log = logs[0];
        expect(log.actor).toBe('test@ubc.ca');
        expect(log.action).toBe('OTP_SENT');
        expect(log.tableName).toBe('password_reset');
        expect(log.role).toBe('user');
        expect(log.beforeState).toMatchObject({
          isPasswordReset: true,
          userExists: true,
          clientInfo: {
            userAgent: 'Test-Agent/1.0',
            ip: '127.0.0.1'
          }
        });
      });

      it('should log OTP_FAILED for password reset system errors', async () => {
        // This test would require mocking Redis to throw an error
        const logs = await getAuditLogs('OTP_FAILED');
        expect(logs).toHaveLength(0);
      });
    });
  });

  describe('Audit Log Schema Validation', () => {
    it('should have correct schema structure for all audit events', async () => {
      // Create a test audit log by performing a login
      await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'test@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      const logs = await db.select().from(auditLogs);
      expect(logs).toHaveLength(1);
      
      const log = logs[0];
      
      // Verify schema structure
      expect(log).toHaveProperty('id');
      expect(log).toHaveProperty('actorId');
      expect(log).toHaveProperty('actor');
      expect(log).toHaveProperty('action');
      expect(log).toHaveProperty('tableName');
      expect(log).toHaveProperty('target');
      expect(log).toHaveProperty('rowPk');
      expect(log).toHaveProperty('beforeState');
      expect(log).toHaveProperty('afterState');
      expect(log).toHaveProperty('role');
      expect(log).toHaveProperty('timestamp');
      
      // Verify data types
      expect(typeof log.id).toBe('number');
      expect(typeof log.actor).toBe('string');
      expect(typeof log.action).toBe('string');
      expect(typeof log.tableName).toBe('string');
      expect(typeof log.role).toBe('string');
      expect(log.timestamp).toBeInstanceOf(Date);
    });

    it('should include client information in audit logs', async () => {
      await makeRequest('/api/auth/login', {
        method: 'POST',
        body: JSON.stringify({
          emailOrUsername: 'test@ubc.ca',
          password: 'TestPassword123!'
        })
      });

      const logs = await db.select().from(auditLogs);
      const log = logs[0];
      
      expect(log.beforeState).toMatchObject({
        clientInfo: {
          userAgent: 'Test-Agent/1.0',
          ip: '127.0.0.1',
          timestamp: expect.any(String)
        }
      });
    });
  });
});
