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
          inArray(auditLogs.action, ['LOGIN_SUCCESS', 'LOGOUT_SUCCESS', 'TAB_CLOSE', 'JWT_TOKEN_EXPIRED'])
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
    // Get all login events (not just within the range) to track session state
    const loginEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(eq(auditLogs.action, 'LOGIN_SUCCESS'))
      .orderBy(desc(auditLogs.timestamp));

    // Get all logout/tab close/JWT expiration events (not just within the range) to track session state
    const logoutEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(inArray(auditLogs.action, ['LOGOUT_SUCCESS', 'TAB_CLOSE', 'JWT_TOKEN_EXPIRED']))
      .orderBy(desc(auditLogs.timestamp));

    // Group events by user to find their most recent login and logout
    const userEvents = new Map<string, { lastLogin?: Date; lastLogout?: Date }>();

    // Process login events
    for (const event of loginEvents) {
      if (!userEvents.has(event.actor)) {
        userEvents.set(event.actor, {});
      }
      const userEvent = userEvents.get(event.actor)!;
      if (!userEvent.lastLogin || event.timestamp > userEvent.lastLogin) {
        userEvent.lastLogin = event.timestamp;
      }
    }

    // Process logout events
    for (const event of logoutEvents) {
      if (!userEvents.has(event.actor)) {
        userEvents.set(event.actor, {});
      }
      const userEvent = userEvents.get(event.actor)!;
      if (!userEvent.lastLogout || event.timestamp > userEvent.lastLogout) {
        userEvent.lastLogout = event.timestamp;
      }
    }

    // Count active users within the specified range
    let activeUsers = 0;
    for (const [user, events] of userEvents) {
      const { lastLogin, lastLogout } = events;
      
      // User is active if:
      // 1. They have logged in within the specified range
      // 2. Their last login is more recent than their last logout (or they never logged out)
      if (lastLogin && lastLogin >= startDate && lastLogin <= endDate) {
        if (!lastLogout || lastLogin > lastLogout) {
          activeUsers++;
        }
      }
    }

    return activeUsers;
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
    
    // Get all login events for each user
    const loginEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(eq(auditLogs.action, 'LOGIN_SUCCESS'))
      .orderBy(desc(auditLogs.timestamp));

    // Get all logout/JWT expiration events for each user
    const logoutEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(inArray(auditLogs.action, ['LOGOUT_SUCCESS', 'TAB_CLOSE', 'JWT_TOKEN_EXPIRED']))
      .orderBy(desc(auditLogs.timestamp));

    // Group events by user
    const userLoginTimes = new Map<string, Date[]>();
    const userLogoutTimes = new Map<string, Date[]>();

    // Collect all login times for each user
    for (const event of loginEvents) {
      if (!userLoginTimes.has(event.actor)) {
        userLoginTimes.set(event.actor, []);
      }
      userLoginTimes.get(event.actor)!.push(event.timestamp);
    }

    // Collect all logout times for each user
    for (const event of logoutEvents) {
      if (!userLogoutTimes.has(event.actor)) {
        userLogoutTimes.set(event.actor, []);
      }
      userLogoutTimes.get(event.actor)!.push(event.timestamp);
    }

    // Calculate active users
    let activeUsers = 0;
    for (const [user, loginTimes] of userLoginTimes) {
      const logoutTimes = userLogoutTimes.get(user) || [];
      
      // Sort times in descending order (most recent first)
      const sortedLoginTimes = loginTimes.sort((a, b) => b.getTime() - a.getTime());
      const sortedLogoutTimes = logoutTimes.sort((a, b) => b.getTime() - a.getTime());
      
      // Check if user's most recent login is within the time window
      const mostRecentLogin = sortedLoginTimes[0];
      if (mostRecentLogin >= cutoffTime) {
        // Check if user logged out after their most recent login
        const mostRecentLogout = sortedLogoutTimes[0];
        
        // User is active if they never logged out or their most recent login is after their most recent logout
        if (!mostRecentLogout || mostRecentLogin > mostRecentLogout) {
          activeUsers++;
        }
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
    
    // Get all login events (not just recent ones) to track session state
    const loginEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(eq(auditLogs.action, 'LOGIN_SUCCESS'))
      .orderBy(desc(auditLogs.timestamp));

    // Get all logout/tab close/JWT expiration events
    const logoutEvents = await db
      .select({
        actor: auditLogs.actor,
        timestamp: auditLogs.timestamp
      })
      .from(auditLogs)
      .where(inArray(auditLogs.action, ['LOGOUT_SUCCESS', 'TAB_CLOSE', 'JWT_TOKEN_EXPIRED']))
      .orderBy(desc(auditLogs.timestamp));

    // Group events by user to find their most recent login and logout
    const userEvents = new Map<string, { lastLogin?: Date; lastLogout?: Date }>();

    // Process login events
    for (const event of loginEvents) {
      if (!userEvents.has(event.actor)) {
        userEvents.set(event.actor, {});
      }
      const userEvent = userEvents.get(event.actor)!;
      if (!userEvent.lastLogin || event.timestamp > userEvent.lastLogin) {
        userEvent.lastLogin = event.timestamp;
      }
    }

    // Process logout events
    for (const event of logoutEvents) {
      if (!userEvents.has(event.actor)) {
        userEvents.set(event.actor, {});
      }
      const userEvent = userEvents.get(event.actor)!;
      if (!userEvent.lastLogout || event.timestamp > userEvent.lastLogout) {
        userEvent.lastLogout = event.timestamp;
      }
    }

    // Count active users
    let activeUsers = 0;
    for (const [user, events] of userEvents) {
      const { lastLogin, lastLogout } = events;
      
      // User is active if:
      // 1. They have logged in within the time window
      // 2. Their last login is more recent than their last logout (or they never logged out)
      if (lastLogin && lastLogin >= cutoffTime) {
        if (!lastLogout || lastLogin > lastLogout) {
          activeUsers++;
        }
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