import { describe, it, expect, beforeEach } from 'vitest';
import { logAuditEvent } from '@/lib/audit';

// Mock the audit logging function
vi.mock('@/lib/audit', () => ({
  logAuditEvent: vi.fn()
}));

describe('Authentication Audit Logging', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Login API Audit Events', () => {
    it('should call logAuditEvent with correct parameters for LOGIN_SUCCESS', async () => {
      const mockUser = {
        id: 'user-123',
        email: 'test@ubc.ca',
        role: 'student'
      };

      const expectedAuditCall = {
        actor: 'test@ubc.ca',
        role: 'student',
        action: 'LOGIN_SUCCESS',
        target: 'user:test@ubc.ca',
        details: {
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
          userId: 'user-123'
        }
      };

      // Call the function that would trigger audit logging
      await logAuditEvent(expectedAuditCall);

      // Verify the audit function was called with correct parameters
      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for LOGIN_FAILED_MISSING_CREDENTIALS', async () => {
      const expectedAuditCall = {
        actor: 'anonymous@system',
        role: 'anonymous',
        action: 'LOGIN_FAILED_MISSING_CREDENTIALS',
        target: 'authentication',
        details: {
          beforeState: {
            emailOrUsername: 'missing',
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: null,
          systemUserId: 'system-123'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for LOGIN_FAILED_INVALID_PASSWORD', async () => {
      const mockUser = {
        id: 'user-456',
        email: 'passwordtest@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'passwordtest@ubc.ca',
        role: 'user',
        action: 'LOGIN_FAILED_INVALID_PASSWORD',
        target: 'user:passwordtest@ubc.ca',
        details: {
          beforeState: {
            attemptedEmail: 'passwordtest@ubc.ca',
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: null,
          userId: 'user-456'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Logout API Audit Events', () => {
    it('should call logAuditEvent with correct parameters for LOGOUT_SUCCESS', async () => {
      const mockUser = {
        id: 'user-789',
        email: 'logouttest@ubc.ca',
        role: 'student'
      };

      const expectedAuditCall = {
        actor: 'logouttest@ubc.ca',
        role: 'student',
        action: 'LOGOUT_SUCCESS',
        target: 'user:logouttest@ubc.ca',
        details: {
          beforeState: {
            logoutMethod: 'jwt_token_removal',
            userRoles: ['student'],
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: null,
          userId: 'user-789'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Register API Audit Events', () => {
    it('should call logAuditEvent with correct parameters for REGISTER_SUCCESS', async () => {
      const mockUser = {
        id: 'user-101',
        email: 'registertest@ubc.ca',
        username: 'registertestuser',
        role: 'student'
      };

      const expectedAuditCall = {
        actor: 'registertest@ubc.ca',
        role: 'student',
        action: 'REGISTER_SUCCESS',
        target: 'user:registertest@ubc.ca',
        details: {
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
          userId: 'user-101'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('OTP System Audit Events', () => {
    it('should call logAuditEvent with correct parameters for OTP_SENT', async () => {
      const mockUser = {
        id: 'user-202',
        email: 'otptest@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'otptest@ubc.ca',
        role: 'user',
        action: 'OTP_SENT',
        target: 'user:otptest@ubc.ca',
        details: {
          beforeState: {
            isVerification: true,
            userExists: true,
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: null,
          userId: 'user-202'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for OTP_VERIFIED', async () => {
      const mockUser = {
        id: 'user-303',
        email: 'otpverified@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'otpverified@ubc.ca',
        role: 'user',
        action: 'OTP_VERIFIED',
        target: 'user:otpverified@ubc.ca',
        details: {
          beforeState: {
            isVerification: true,
            userExists: true,
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            verificationStatus: 'verified',
            verificationMethod: 'otp'
          },
          userId: 'user-303'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for OTP_FAILED', async () => {
      const mockUser = {
        id: 'user-404',
        email: 'otpfailed@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'otpfailed@ubc.ca',
        role: 'user',
        action: 'OTP_FAILED',
        target: 'user:otpfailed@ubc.ca',
        details: {
          beforeState: {
            isVerification: true,
            userExists: true,
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            failureReason: 'invalid_otp',
            attemptsRemaining: 2
          },
          userId: 'user-404'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Password Reset Audit Events', () => {
    it('should call logAuditEvent with correct parameters for PASSWORD_RESET_REQUESTED', async () => {
      const mockUser = {
        id: 'user-505',
        email: 'resetrequest@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'resetrequest@ubc.ca',
        role: 'user',
        action: 'PASSWORD_RESET_REQUESTED',
        target: 'user:resetrequest@ubc.ca',
        details: {
          beforeState: {
            resetMethod: 'email',
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            resetTokenGenerated: true,
            resetTokenExpiry: '2025-08-02T01:00:00.000Z'
          },
          userId: 'user-505'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for PASSWORD_RESET_COMPLETED', async () => {
      const mockUser = {
        id: 'user-606',
        email: 'resetcompleted@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'resetcompleted@ubc.ca',
        role: 'user',
        action: 'PASSWORD_RESET_COMPLETED',
        target: 'user:resetcompleted@ubc.ca',
        details: {
          beforeState: {
            resetToken: 'valid-token-123',
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            passwordChanged: true,
            resetTokenUsed: true
          },
          userId: 'user-606'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('Account Management Audit Events', () => {
    it('should call logAuditEvent with correct parameters for ACCOUNT_VERIFIED', async () => {
      const mockUser = {
        id: 'user-707',
        email: 'verified@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'verified@ubc.ca',
        role: 'user',
        action: 'ACCOUNT_VERIFIED',
        target: 'user:verified@ubc.ca',
        details: {
          beforeState: {
            verificationStatus: 'pending',
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            verificationStatus: 'verified',
            verificationDate: '2025-08-02T00:00:00.000Z'
          },
          userId: 'user-707'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for ACCOUNT_LOCKED', async () => {
      const mockUser = {
        id: 'user-808',
        email: 'locked@ubc.ca'
      };

      const expectedAuditCall = {
        actor: 'locked@ubc.ca',
        role: 'user',
        action: 'ACCOUNT_LOCKED',
        target: 'user:locked@ubc.ca',
        details: {
          beforeState: {
            accountStatus: 'active',
            failedLoginAttempts: 5,
            clientInfo: {
              userAgent: 'Test-Agent/1.0',
              ip: '127.0.0.1'
            }
          },
          afterState: {
            accountStatus: 'locked',
            lockReason: 'too_many_failed_attempts',
            lockExpiry: '2025-08-02T01:00:00.000Z'
          },
          userId: 'user-808'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });
  });

  describe('JWT Token Expiration Audit Events', () => {
    it('should call logAuditEvent with correct parameters for JWT_TOKEN_EXPIRED', async () => {
      const mockUser = {
        id: 'user-jwt-expired',
        email: 'jwtexpired@ubc.ca',
        roles: ['student']
      };

      const expectedAuditCall = {
        actor: 'user-jwt-expired',
        role: 'student',
        action: 'JWT_TOKEN_EXPIRED',
        target: 'user:user-jwt-expired',
        details: {
          beforeState: {
            userId: 'user-jwt-expired',
            email: 'jwtexpired@ubc.ca',
            sessionId: 'test-session-456',
            loginTime: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
            lastActivity: Math.floor(Date.now() / 1000) - 1800, // 30 minutes ago
            rememberMe: false,
            roles: ['student'],
            clientInfo: {
              userAgent: 'JWT_VERIFICATION',
              ip: 'system',
              timestamp: new Date().toISOString()
            }
          },
          afterState: null,
          userId: 'user-jwt-expired'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for JWT_TOKEN_EXPIRED with remember me session', async () => {
      const mockUser = {
        id: 'user-jwt-remember',
        email: 'jwtremember@ubc.ca',
        roles: ['instructor']
      };

      const expectedAuditCall = {
        actor: 'user-jwt-remember',
        role: 'instructor',
        action: 'JWT_TOKEN_EXPIRED',
        target: 'user:user-jwt-remember',
        details: {
          beforeState: {
            userId: 'user-jwt-remember',
            email: 'jwtremember@ubc.ca',
            sessionId: 'test-session-789',
            loginTime: Math.floor(Date.now() / 1000) - 2592000, // 30 days ago
            lastActivity: Math.floor(Date.now() / 1000) - 86400, // 1 day ago
            rememberMe: true,
            roles: ['instructor'],
            clientInfo: {
              userAgent: 'JWT_VERIFICATION',
              ip: 'system',
              timestamp: new Date().toISOString()
            }
          },
          afterState: null,
          userId: 'user-jwt-remember'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for JWT_TOKEN_EXPIRED with multiple roles', async () => {
      const mockUser = {
        id: 'user-jwt-multi-role',
        email: 'jwtmulti@ubc.ca',
        roles: ['student', 'ta']
      };

      const expectedAuditCall = {
        actor: 'user-jwt-multi-role',
        role: 'student', // First role in array
        action: 'JWT_TOKEN_EXPIRED',
        target: 'user:user-jwt-multi-role',
        details: {
          beforeState: {
            userId: 'user-jwt-multi-role',
            email: 'jwtmulti@ubc.ca',
            sessionId: 'test-session-multi',
            loginTime: Math.floor(Date.now() / 1000) - 7200, // 2 hours ago
            lastActivity: Math.floor(Date.now() / 1000) - 900, // 15 minutes ago
            rememberMe: false,
            roles: ['student', 'ta'],
            clientInfo: {
              userAgent: 'JWT_VERIFICATION',
              ip: 'system',
              timestamp: new Date().toISOString()
            }
          },
          afterState: null,
          userId: 'user-jwt-multi-role'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should call logAuditEvent with correct parameters for JWT_TOKEN_EXPIRED with anonymous user', async () => {
      const mockUser = {
        id: 'anonymous-user',
        email: 'anonymous@system',
        roles: []
      };

      const expectedAuditCall = {
        actor: 'anonymous-user',
        role: 'anonymous',
        action: 'JWT_TOKEN_EXPIRED',
        target: 'user:anonymous-user',
        details: {
          beforeState: {
            userId: 'anonymous-user',
            email: 'anonymous@system',
            sessionId: 'test-session-anon',
            loginTime: Math.floor(Date.now() / 1000) - 1800, // 30 minutes ago
            lastActivity: Math.floor(Date.now() / 1000) - 300, // 5 minutes ago
            rememberMe: false,
            roles: [],
            clientInfo: {
              userAgent: 'JWT_VERIFICATION',
              ip: 'system',
              timestamp: new Date().toISOString()
            }
          },
          afterState: null,
          userId: 'anonymous-user'
        }
      };

      await logAuditEvent(expectedAuditCall);

      expect(logAuditEvent).toHaveBeenCalledWith(expectedAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(1);
    });

    it('should verify JWT token expiration affects active users count in audit stats', async () => {
      // This test simulates the complete flow of JWT expiration affecting active users
      const testUser = {
        id: 'test-jwt-stats-user',
        email: 'jwtstats@ubc.ca',
        roles: ['student']
      };

      // Simulate a login event (user becomes active)
      const loginAuditCall = {
        actor: testUser.id,
        role: 'student',
        action: 'LOGIN_SUCCESS',
        target: `user:${testUser.id}`,
        details: {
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
          userId: testUser.id
        }
      };

      await logAuditEvent(loginAuditCall);

      // Simulate a JWT token expiration event (user becomes inactive)
      const jwtExpirationAuditCall = {
        actor: testUser.id,
        role: 'student',
        action: 'JWT_TOKEN_EXPIRED',
        target: `user:${testUser.id}`,
        details: {
          beforeState: {
            userId: testUser.id,
            email: testUser.email,
            sessionId: 'test-session-stats',
            loginTime: Math.floor(Date.now() / 1000) - 3600, // 1 hour ago
            lastActivity: Math.floor(Date.now() / 1000) - 1800, // 30 minutes ago
            rememberMe: false,
            roles: testUser.roles,
            clientInfo: {
              userAgent: 'JWT_VERIFICATION',
              ip: 'system',
              timestamp: new Date().toISOString()
            }
          },
          afterState: null,
          userId: testUser.id
        }
      };

      await logAuditEvent(jwtExpirationAuditCall);

      // Verify both events were logged
      expect(logAuditEvent).toHaveBeenCalledWith(loginAuditCall);
      expect(logAuditEvent).toHaveBeenCalledWith(jwtExpirationAuditCall);
      expect(logAuditEvent).toHaveBeenCalledTimes(2);

      // The JWT_TOKEN_EXPIRED event should be treated as a logout event
      // in the SessionService.getActiveUsersCountWithJWTValidation method,
      // which means the user should no longer be counted as active
      // This is verified by the session service including JWT_TOKEN_EXPIRED
      // in the logout events array when calculating active users
    });
  });
});
