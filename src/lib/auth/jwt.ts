import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { db } from '@/db/index';
import { auditLogs } from '@/db/schema/audit';
import { logAuditEvent } from '@/lib/audit';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

export interface TokenPayload {
  id: string;
  userId: string;
  email: string;
  username: string;
  roles: string[];
  sessionId: string; // Unique session identifier
  loginTime: number; // Unix timestamp when user logged in
  lastActivity: number; // Unix timestamp of last activity
  rememberMe: boolean; // Whether this is a "remember me" session
}

export function generateToken(payload: Omit<TokenPayload, 'sessionId' | 'loginTime' | 'lastActivity'>, rememberMe: boolean = false): string {
  const now = Math.floor(Date.now() / 1000); // Current time in seconds
  
  const tokenPayload: TokenPayload = {
    ...payload,
    sessionId: uuidv4(),
    loginTime: now,
    lastActivity: now,
    rememberMe
  };
  
  // If remember me is checked, token expires in 30 days, otherwise 24 hours
  const expiresIn = rememberMe ? '30d' : '24h';
  
  return jwt.sign(tokenPayload, JWT_SECRET, { expiresIn });
}

export function verifyToken(token: string): TokenPayload {
  try {
    return jwt.verify(token, JWT_SECRET) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid token');
  }
}

/**
 * Verifies a token and logs automatic logout if it's expired
 * @param token The JWT token to verify
 * @returns The token payload if valid, null if expired
 */
export async function verifyTokenWithLogout(token: string): Promise<TokenPayload | null> {
  try {
    return verifyToken(token);
  } catch (error) {
    // Token is invalid/expired, try to extract payload for logout logging
    try {
      const decoded = jwt.decode(token) as TokenPayload;
      if (decoded && decoded.userId) {
        // Log JWT token expiration using the proper audit system
        await logAuditEvent({
          actor: decoded.userId,
          role: decoded.roles?.[0] || 'anonymous',
          action: 'JWT_TOKEN_EXPIRED',
          target: `user:${decoded.userId}`,
          details: {
            beforeState: {
              userId: decoded.userId,
              email: decoded.email,
              sessionId: decoded.sessionId,
              loginTime: decoded.loginTime,
              lastActivity: decoded.lastActivity,
              rememberMe: decoded.rememberMe,
              roles: decoded.roles,
              clientInfo: {
                userAgent: 'JWT_VERIFICATION',
                ip: 'system',
                timestamp: new Date().toISOString()
              }
            },
            afterState: null,
            userId: decoded.userId
          }
        });
        
        console.log(`JWT token expiration logged for user ${decoded.userId}`);
      }
    } catch (logoutError) {
      console.warn('Failed to log JWT token expiration:', logoutError);
    }
    
    throw new Error('Invalid token');
  }
}

/**
 * Updates the last activity time in a JWT token
 * @param token The JWT token to update
 * @returns A new JWT token with updated lastActivity
 */
export function updateTokenActivity(token: string): string {
  try {
    const payload = verifyToken(token);
    const now = Math.floor(Date.now() / 1000);
    
    const updatedPayload: TokenPayload = {
      ...payload,
      lastActivity: now
    };
    
    // Re-sign with the same expiration logic
    const expiresIn = payload.rememberMe ? '30d' : '24h';
    return jwt.sign(updatedPayload, JWT_SECRET, { expiresIn });
  } catch (error) {
    throw new Error('Failed to update token activity');
  }
}

/**
 * Checks if a JWT token has expired
 * @param token The JWT token to check
 * @returns True if token is expired, false otherwise
 */
export function isTokenExpired(token: string): boolean {
  try {
    jwt.verify(token, JWT_SECRET);
    return false;
  } catch (error) {
    return true;
  }
}

/**
 * Gets the age of a JWT token in seconds
 * @param token The JWT token to check
 * @returns Token age in seconds
 */
export function getTokenAge(token: string): number {
  try {
    const payload = verifyToken(token);
    const now = Math.floor(Date.now() / 1000);
    return now - payload.loginTime;
  } catch (error) {
    throw new Error('Failed to get token age');
  }
}

/**
 * Gets the last activity timestamp from a JWT token
 * @param token The JWT token to check
 * @returns Last activity timestamp in seconds
 */
export function getLastActivity(token: string): number {
  try {
    const payload = verifyToken(token);
    return payload.lastActivity;
  } catch (error) {
    throw new Error('Failed to get last activity');
  }
}

/**
 * Gets session information from a JWT token
 * @param token The JWT token to extract session info from
 * @returns Session information object
 */
export function getSessionInfo(token: string) {
  try {
    const payload = verifyToken(token);
    return {
      sessionId: payload.sessionId,
      loginTime: payload.loginTime,
      lastActivity: payload.lastActivity,
      rememberMe: payload.rememberMe,
      userId: payload.userId,
      email: payload.email,
      username: payload.username,
      roles: payload.roles
    };
  } catch (error) {
    throw new Error('Failed to get session info');
  }
} 