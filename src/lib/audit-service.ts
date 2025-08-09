import { db } from "@/db/index";
import { auditLogs } from "@/db/schema/audit";
import { desc, asc, eq, and, gte, lte, inArray, like } from "drizzle-orm";

export interface AuditLogFilters {
  startDate?: string;
  endDate?: string;
  actor?: string;
  role?: string;
  action?: string;
  target?: string;
  tableName?: string;
}

export interface AuditLogOptions {
  limit?: number;
  offset?: number;
  orderBy?: 'asc' | 'desc';
  orderByField?: 'timestamp' | 'actor' | 'action' | 'target';
}

export interface ProcessedAuditLog {
  id: string;
  tableName: string;
  action: string;
  actor: string;
  role: string;
  target: string;
  timestamp: string;
  beforeState: any;
  afterState: any;
}

export class AuditService {
  /**
   * Fetch audit logs with filtering and pagination
   */
  static async fetchAuditLogs(filters: AuditLogFilters = {}, options: AuditLogOptions = {}) {
    const {
      startDate,
      endDate,
      actor,
      role,
      action,
      target,
      tableName
    } = filters;

    const {
      limit = 50,
      offset = 0,
      orderBy = 'desc',
      orderByField = 'timestamp'
    } = options;

    // Build where conditions
    const whereConditions = [];

    if (startDate) {
      whereConditions.push(gte(auditLogs.timestamp, new Date(startDate)));
    }

    if (endDate) {
      whereConditions.push(lte(auditLogs.timestamp, new Date(endDate)));
    }

    if (actor) {
      whereConditions.push(eq(auditLogs.actor, actor));
    }

    if (role) {
      whereConditions.push(eq(auditLogs.role, role));
    }

    if (action) {
      whereConditions.push(eq(auditLogs.action, action));
    }

    if (target) {
      whereConditions.push(eq(auditLogs.target, target));
    }

    if (tableName) {
      whereConditions.push(eq(auditLogs.tableName, tableName));
    }

    // Build order by clause
    const orderByClause = orderByField === 'timestamp' 
      ? (orderBy === 'desc' ? desc(auditLogs.timestamp) : asc(auditLogs.timestamp))
      : orderByField === 'actor'
      ? (orderBy === 'desc' ? desc(auditLogs.actor) : asc(auditLogs.actor))
      : orderByField === 'action'
      ? (orderBy === 'desc' ? desc(auditLogs.action) : asc(auditLogs.action))
      : orderByField === 'target'
      ? (orderBy === 'desc' ? desc(auditLogs.target) : asc(auditLogs.target))
      : desc(auditLogs.timestamp);

    try {
      const logs = await db
        .select({
          id: auditLogs.id,
          tableName: auditLogs.tableName,
          action: auditLogs.action,
          actor: auditLogs.actor,
          role: auditLogs.role,
          target: auditLogs.target,
          timestamp: auditLogs.timestamp,
          beforeState: auditLogs.beforeState,
          afterState: auditLogs.afterState,
        })
        .from(auditLogs)
        .where(whereConditions.length > 0 ? and(...whereConditions) : undefined)
        .orderBy(orderByClause)
        .limit(limit)
        .offset(offset);

      return logs;
    } catch (error) {
      console.error('Error fetching audit logs:', error);
      throw new Error('Failed to fetch audit logs');
    }
  }

  /**
   * Process basic audit logs (common fields for all audit types)
   */
  static processBasicLogs(logs: any[]): ProcessedAuditLog[] {
    return logs.map(log => ({
      id: log.id,
      tableName: log.tableName,
      action: log.action,
      actor: log.actor,
      role: log.role,
      target: log.target,
      timestamp: log.timestamp,
      beforeState: log.beforeState,
      afterState: log.afterState,
    }));
  }

  /**
   * Format response with pagination info
   */
  static formatResponse(logs: ProcessedAuditLog[], totalCount?: number) {
    return {
      logs,
      pagination: {
        total: totalCount || logs.length,
        count: logs.length,
        hasMore: totalCount ? totalCount > logs.length : false
      }
    };
  }

  /**
   * Get total count for pagination
   */
  static async getTotalCount(filters: AuditLogFilters = {}) {
    const {
      startDate,
      endDate,
      actor,
      role,
      action,
      target,
      tableName
    } = filters;

    const whereConditions = [];

    if (startDate) {
      whereConditions.push(gte(auditLogs.timestamp, new Date(startDate)));
    }

    if (endDate) {
      whereConditions.push(lte(auditLogs.timestamp, new Date(endDate)));
    }

    if (actor) {
      whereConditions.push(eq(auditLogs.actor, actor));
    }

    if (role) {
      whereConditions.push(eq(auditLogs.role, role));
    }

    if (action) {
      whereConditions.push(eq(auditLogs.action, action));
    }

    if (target) {
      whereConditions.push(eq(auditLogs.target, target));
    }

    if (tableName) {
      whereConditions.push(eq(auditLogs.tableName, tableName));
    }

    try {
      const result = await db
        .select({ count: auditLogs.id })
        .from(auditLogs)
        .where(whereConditions.length > 0 ? and(...whereConditions) : undefined);

      return result.length;
    } catch (error) {
      console.error('Error getting total count:', error);
      return 0;
    }
  }
} 