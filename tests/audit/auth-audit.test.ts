import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { NextRequest } from 'next/server';
import { logAuditEvent } from '@/lib/audit';
import { withSimpleAuditLog } from '@/utils/withAuditLog';

// Mock the database
vi.mock('@/lib/db', () => ({
  db: {
    insert: vi.fn(),
    select: vi.fn(),
    from: vi.fn()
  }
}));

// Mock the logger
vi.mock('@/lib/logger', () => ({
  auditLogger: {
    info: vi.fn(),
    warn: vi.fn(),
    error: vi.fn()
  }
}));

describe('Authentication Audit Logging', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('Login Audit Events', () => {
    const mockUser = {
      email: 'test@ubc.ca',
      roles: ['student'],
      id: '123e4567-e89b-12d3-a456-426614174000'
    };

    const mockRequest = {
      headers: {
        get: vi.fn((key: string) => {
          if (key === 'user-agent') return 'Mozilla/5.0 (Test Browser)';
          if (key === 'x-forwarded-for') return '192.168.1.1';
          return null;
        })
      }
    } as unknown as NextRequest;

    it('should log LOGIN_SUCCESS event', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true, user: mockUser });
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'LOGIN_SUCCESS',
        'user_authentication',
        (result) => ({
          userId: result.user.id,
          email: result.user.email,
          roles: result.user.roles,
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_MISSING_CREDENTIALS event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Missing credentials'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGIN_FAILED_MISSING_CREDENTIALS',
        'user_authentication',
        undefined,
        { logErrors: true }
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_USER_NOT_FOUND event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('User not found'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'nonexistent@ubc.ca', roles: [] },
        'LOGIN_FAILED_USER_NOT_FOUND',
        'user_authentication'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_INVALID_PASSWORD event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Invalid password'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGIN_FAILED_INVALID_PASSWORD',
        'user_authentication'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_UNVERIFIED_USER event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('User not verified'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'unverified@ubc.ca', roles: [] },
        'LOGIN_FAILED_UNVERIFIED_USER',
        'user_authentication'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_DEACTIVATED_USER event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('User deactivated'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'deactivated@ubc.ca', roles: [] },
        'LOGIN_FAILED_DEACTIVATED_USER',
        'user_authentication'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGIN_FAILED_SYSTEM_ERROR event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Database connection failed'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGIN_FAILED_SYSTEM_ERROR',
        'user_authentication'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });
  });

  describe('Logout Audit Events', () => {
    const mockUser = {
      email: 'test@ubc.ca',
      roles: ['student'],
      id: '123e4567-e89b-12d3-a456-426614174000'
    };

    it('should log LOGOUT_SUCCESS event', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true });
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'LOGOUT_SUCCESS',
        'user_session',
        (result) => ({
          userId: mockUser.id,
          email: mockUser.email,
          sessionTerminated: true,
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGOUT_FAILED_NO_TOKEN event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('No token provided'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGOUT_FAILED_NO_TOKEN',
        'user_session'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGOUT_FAILED_INVALID_TOKEN event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Invalid token'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGOUT_FAILED_INVALID_TOKEN',
        'user_session'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGOUT_FAILED_USER_NOT_FOUND event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('User not found'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'nonexistent@ubc.ca', roles: [] },
        'LOGOUT_FAILED_USER_NOT_FOUND',
        'user_session'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log LOGOUT_FAILED_SYSTEM_ERROR event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Database error'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'LOGOUT_FAILED_SYSTEM_ERROR',
        'user_session'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });
  });

  describe('Register Audit Events', () => {
    const mockNewUser = {
      email: 'newuser@ubc.ca',
      username: 'newuser',
      roles: ['student'],
      id: '123e4567-e89b-12d3-a456-426614174001'
    };

    it('should log REGISTER_SUCCESS event', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true, user: mockNewUser });
      
      const result = await withSimpleAuditLog(
        operation,
        mockNewUser,
        'REGISTER_SUCCESS',
        'user_registration',
        (result) => ({
          userId: result.user.id,
          email: result.user.email,
          username: result.user.username,
          role: result.user.roles[0],
          registrationMethod: 'email',
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log REGISTER_FAILED_PASSWORD_VALIDATION_ERROR event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Password validation failed'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'REGISTER_FAILED_PASSWORD_VALIDATION_ERROR',
        'user_registration'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log REGISTER_FAILED_SYSTEM_ERROR event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Database connection failed'));
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'REGISTER_FAILED_SYSTEM_ERROR',
        'user_registration'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });
  });

  describe('OTP System Audit Events', () => {
    const mockUser = {
      email: 'test@ubc.ca',
      roles: ['student'],
      id: '123e4567-e89b-12d3-a456-426614174000'
    };

    it('should log OTP_SENT event for email verification', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true, otpType: 'email_verification' });
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'OTP_SENT',
        'otp_verification',
        (result) => ({
          email: mockUser.email,
          otpType: result.otpType,
          purpose: 'email_verification',
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log OTP_SENT event for password reset', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true, otpType: 'password_reset' });
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'OTP_SENT',
        'password_reset',
        (result) => ({
          email: mockUser.email,
          otpType: result.otpType,
          purpose: 'password_reset',
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log OTP_VERIFIED event', async () => {
      const operation = vi.fn().mockResolvedValue({ success: true, verified: true });
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'OTP_VERIFIED',
        'otp_verification',
        (result) => ({
          email: mockUser.email,
          verified: result.verified,
          verificationMethod: 'otp',
          clientInfo: {
            userAgent: 'Mozilla/5.0 (Test Browser)',
            ipAddress: '192.168.1.1'
          }
        })
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(true);
    });

    it('should log OTP_FAILED event for invalid OTP', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('Invalid OTP'));
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'OTP_FAILED',
        'otp_verification',
        undefined,
        { logErrors: true }
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });

    it('should log OTP_EXPIRED event', async () => {
      const operation = vi.fn().mockRejectedValue(new Error('OTP expired'));
      
      const result = await withSimpleAuditLog(
        operation,
        mockUser,
        'OTP_EXPIRED',
        'otp_verification'
      );

      expect(result.success).toBe(false);
      expect(result.auditLogged).toBe(true);
    });
  });

  describe('Direct Audit Event Logging', () => {
    it('should log audit event directly', async () => {
      const auditData = {
        actor: 'test@ubc.ca',
        role: 'student',
        action: 'TEST_ACTION',
        target: 'test_target',
        details: {
          test: 'data',
          timestamp: new Date().toISOString()
        }
      };

      await expect(logAuditEvent(auditData)).resolves.not.toThrow();
    });

    it('should handle audit logging errors gracefully', async () => {
      // Mock the database to throw an error
      const { db } = await import('@/lib/db');
      vi.mocked(db.insert).mockRejectedValue(new Error('Database error'));

      const auditData = {
        actor: 'test@ubc.ca',
        role: 'student',
        action: 'TEST_ACTION',
        target: 'test_target',
        details: { test: 'data' }
      };

      // Should not throw, but log the error
      await expect(logAuditEvent(auditData)).resolves.not.toThrow();
    });
  });

  describe('Audit Wrapper Performance', () => {
    it('should measure operation duration', async () => {
      const operation = vi.fn().mockImplementation(() => 
        new Promise(resolve => setTimeout(() => resolve({ success: true }), 100))
      );
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'PERFORMANCE_TEST',
        'test_target',
        undefined,
        { logPerformance: true }
      );

      expect(result.success).toBe(true);
      expect(result.duration).toBeGreaterThan(90); // Should be around 100ms
      expect(result.auditLogged).toBe(true);
    });

    it('should handle audit logging failures without breaking main operation', async () => {
      // Mock the audit logger to throw an error
      const { auditLogger } = await import('@/lib/logger');
      vi.mocked(auditLogger.info).mockImplementation(() => {
        throw new Error('Audit logging failed');
      });

      const operation = vi.fn().mockResolvedValue({ success: true });
      
      const result = await withSimpleAuditLog(
        operation,
        { email: 'test@ubc.ca', roles: [] },
        'AUDIT_FAILURE_TEST',
        'test_target',
        undefined,
        { skipAuditOnError: true }
      );

      expect(result.success).toBe(true);
      expect(result.auditLogged).toBe(false); // Should be false due to audit failure
    });
  });
}); 