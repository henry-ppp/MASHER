import { NextRequest, NextResponse } from "next/server";
import { AuditService, AuditLogFilters } from "@/lib/audit-service";
import { SessionService } from "@/lib/session-service";
import { db } from "@/db/index";
import { auditLogs } from "@/db/schema/audit";
import { desc, asc, eq, and, gte, lte, inArray, like, count, sql } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    
    // Parse query parameters
    const startDate = searchParams.get('startDate') || undefined;
    const endDate = searchParams.get('endDate') || undefined;
    const actor = searchParams.get('actor') || undefined;
    const role = searchParams.get('role') || undefined;
    const action = searchParams.get('action') || undefined;
    const target = searchParams.get('target') || undefined;
    const tableName = searchParams.get('tableName') || undefined;

    // Build filters
    const filters: AuditLogFilters = {
      startDate,
      endDate,
      actor,
      role,
      action,
      target,
      tableName
    };

    // Build where conditions for statistics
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

    const whereClause = whereConditions.length > 0 ? and(...whereConditions) : undefined;

    // Get total count
    const totalCountResult = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(whereClause);

    const totalCount = totalCountResult[0]?.count || 0;

    // Get DB writes count (CREATE, UPDATE, DELETE, ASSIGN operations)
    const dbWritesResult = await db
      .select({ count: count() })
      .from(auditLogs)
      .where(
        whereClause 
          ? and(whereClause, inArray(auditLogs.action, ['CREATE', 'UPDATE', 'DELETE', 'ASSIGN']))
          : inArray(auditLogs.action, ['CREATE', 'UPDATE', 'DELETE', 'ASSIGN'])
      );

    const dbWrites = dbWritesResult[0]?.count || 0;

    // Get active users count using JWT-based session tracking
    let activeUsers = 0;
    
    if (startDate && endDate) {
      // If time range is specified, use range-based calculation
      activeUsers = await SessionService.getActiveUsersCountInRange(
        new Date(startDate),
        new Date(endDate)
      );
    } else {
      // Default to 30-minute window for active users
      const timeWindowMinutes = 30;
      activeUsers = await SessionService.getActiveUsersCountWithJWTValidation(timeWindowMinutes);
    }

    // Get peak usage hour
    let peakUsage = { hour: null, count: 0 };
    
    if (totalCount > 0) {
      const peakUsageResult = await db
        .select({
          hour: sql<number>`EXTRACT(HOUR FROM ${auditLogs.timestamp} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Vancouver')`,
          count: count()
        })
        .from(auditLogs)
        .where(whereClause)
        .groupBy(sql`EXTRACT(HOUR FROM ${auditLogs.timestamp} AT TIME ZONE 'UTC' AT TIME ZONE 'America/Vancouver')`)
        .orderBy(desc(count()))
        .limit(1);

      if (peakUsageResult.length > 0) {
        peakUsage = {
          hour: peakUsageResult[0].hour,
          count: peakUsageResult[0].count
        };
      }
    }

    // Get action breakdown
    const actionBreakdownResult = await db
      .select({
        action: auditLogs.action,
        count: count()
      })
      .from(auditLogs)
      .where(whereClause)
      .groupBy(auditLogs.action);

    const actionBreakdown = actionBreakdownResult.reduce((acc, item) => {
      acc[item.action] = item.count;
      return acc;
    }, {} as Record<string, number>);

    // Get role breakdown
    const roleBreakdownResult = await db
      .select({
        role: auditLogs.role,
        count: count()
      })
      .from(auditLogs)
      .where(whereClause)
      .groupBy(auditLogs.role);

    const roleBreakdown = roleBreakdownResult.reduce((acc, item) => {
      acc[item.role] = item.count;
      return acc;
    }, {} as Record<string, number>);

    return NextResponse.json({
      totalCount,
      dbWrites,
      activeUsers,
      peakUsage,
      actionBreakdown,
      roleBreakdown
    });
  } catch (error) {
    console.error('Error fetching audit statistics:', error);
    return NextResponse.json(
      { error: 'Failed to fetch audit statistics' },
      { status: 500 }
    );
  }
} 