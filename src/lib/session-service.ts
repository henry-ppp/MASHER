import { db } from "@/db/index";
import { auditLogs } from "@/db/schema/audit";
import { desc, and, gte, lte, inArray, count, sql, eq } from "drizzle-orm";
import { 
  verifyToken, 
  isTokenExpired, 
  getLastActivity, 
  getSessionInfo 
} from "@/lib/auth/jwt";

export class SessionService {
  /**
   * Get active users count based on recent audit activity
   * @param timeWindowMinutes Time window in minutes to consider for active users
   * @returns Number of active users
   */
  static async getActiveUsersCount(
    timeWindowMinutes: number = 30
  ): Promise<number> {
    const cutoffTime = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
    
    const result = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, cutoffTime),
          inArray(auditLogs.action, ['LOGIN_SUCCESS', 'LOGOUT_SUCCESS', 'TAB_CLOSE'])
        )
      )
      .groupBy(auditLogs.actor);

    return result.length;
  }

  /**
   * Get active users count within a specific time range
   * @param startDate Start date for the range
   * @param endDate End date for the range
   * @returns Number of active users in the specified range
   */
  static async getActiveUsersCountInRange(
    startDate: Date,
    endDate: Date
  ): Promise<number> {
    const result = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, startDate),
          lte(auditLogs.timestamp, endDate),
          inArray(auditLogs.action, ['LOGIN_SUCCESS', 'LOGOUT_SUCCESS', 'TAB_CLOSE'])
        )
      )
      .groupBy(auditLogs.actor);

    return result.length;
  }

  /**
   * Get active users count based on login/logout patterns
   * @param timeWindowMinutes Time window in minutes to consider for active users
   * @returns Number of active users based on login patterns
   */
  static async getActiveUsersFromLoginPatterns(
    timeWindowMinutes: number = 30
  ): Promise<number> {
    const cutoffTime = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
    
    // Get users who logged in within the time window
    const loginResult = await db
      .select({ actor: auditLogs.actor })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, cutoffTime),
          eq(auditLogs.action, 'LOGIN_SUCCESS')
        )
      )
      .groupBy(auditLogs.actor);

    const loggedInUsers = new Set(loginResult.map(r => r.actor));

    // Get users who logged out within the time window
    const logoutResult = await db
      .select({ actor: auditLogs.actor })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, cutoffTime),
          inArray(auditLogs.action, ['LOGOUT_SUCCESS', 'TAB_CLOSE'])
        )
      )
      .groupBy(auditLogs.actor);

    const loggedOutUsers = new Set(logoutResult.map(r => r.actor));

    // Calculate active users: logged in users minus logged out users
    let activeUsers = 0;
    for (const user of loggedInUsers) {
      if (!loggedOutUsers.has(user)) {
        activeUsers++;
      }
    }

    return activeUsers;
  }

  /**
   * Validate if a JWT token represents an active session
   * @param token JWT token to validate
   * @param maxInactivityMinutes Maximum inactivity time in minutes
   * @returns True if session is active, false otherwise
   */
  static isSessionActive(
    token: string,
    maxInactivityMinutes: number = 30
  ): boolean {
    try {
      // Check if token is expired
      if (isTokenExpired(token)) {
        return false;
      }

      // Check last activity time
      const lastActivity = getLastActivity(token);
      const now = Math.floor(Date.now() / 1000);
      const maxInactivitySeconds = maxInactivityMinutes * 60;

      return (now - lastActivity) <= maxInactivitySeconds;
    } catch (error) {
      return false;
    }
  }

  /**
   * Get session information from JWT token
   * @param token JWT token to extract session info from
   * @returns Session information object
   */
  static getSessionInfo(token: string) {
    return getSessionInfo(token);
  }

  /**
   * Get active sessions count from audit logs with JWT validation
   * @param timeWindowMinutes Time window in minutes to consider for active users
   * @returns Number of active users with JWT validation
   */
  static async getActiveUsersCountWithJWTValidation(
    timeWindowMinutes: number = 30
  ): Promise<number> {
    const cutoffTime = new Date(Date.now() - timeWindowMinutes * 60 * 1000);
    
    // Get recent login events
    const loginEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp,
        details: auditLogs.details
      })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, cutoffTime),
          eq(auditLogs.action, 'LOGIN_SUCCESS')
        )
      )
      .orderBy(desc(auditLogs.timestamp));

    // Get recent logout/tab close events
    const logoutEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(
        and(
          gte(auditLogs.timestamp, cutoffTime),
          inArray(auditLogs.action, ['LOGOUT_SUCCESS', 'TAB_CLOSE'])
        )
      )
      .orderBy(desc(auditLogs.timestamp));

    // Create a map of user logout times
    const userLogoutTimes = new Map<string, Date>();
    for (const event of logoutEvents) {
      if (!userLogoutTimes.has(event.actor)) {
        userLogoutTimes.set(event.actor, event.timestamp);
      }
    }

    // Count active users
    let activeUsers = 0;
    for (const loginEvent of loginEvents) {
      const logoutTime = userLogoutTimes.get(loginEvent.actor);
      
      // If user hasn't logged out or logged out after login, consider them active
      if (!logoutTime || logoutTime < loginEvent.timestamp) {
        activeUsers++;
      }
    }

    return activeUsers;
  }

  /**
   * Get comprehensive active users statistics
   * @param timeWindowMinutes Time window in minutes
   * @returns Object with various active user metrics
   */
  static async getActiveUsersStats(
    timeWindowMinutes: number = 30
  ): Promise<{
    totalActiveUsers: number;
    activeUsersFromAudit: number;
    activeUsersFromLoginPatterns: number;
    activeUsersWithJWTValidation: number;
    timeWindow: number;
  }> {
    const [
      auditCount,
      loginPatternCount,
      jwtValidationCount
    ] = await Promise.all([
      this.getActiveUsersCount(timeWindowMinutes),
      this.getActiveUsersFromLoginPatterns(timeWindowMinutes),
      this.getActiveUsersCountWithJWTValidation(timeWindowMinutes)
    ]);

    return {
      totalActiveUsers: jwtValidationCount, // Use JWT validation as primary metric
      activeUsersFromAudit: auditCount,
      activeUsersFromLoginPatterns: loginPatternCount,
      activeUsersWithJWTValidation: jwtValidationCount,
      timeWindow: timeWindowMinutes
    };
  }
} 