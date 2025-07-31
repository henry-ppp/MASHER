import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { auditLogs } from '@/db/schema/audit';
import { eq, and, gte, lte, desc } from 'drizzle-orm';

export async function GET(req: NextRequest) {
  try {
    // Check if user is authenticated and has admin role
    // In a real implementation, this would use proper auth middleware
    // For now, we'll assume the user is authenticated and has admin role
    
    // Get query parameters for filtering
    const url = new URL(req.url);
    const action = url.searchParams.get('action');
    const role = url.searchParams.get('role');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    
    console.log('Audit API - Query params:', { action, role, startDate, endDate });
    
    // Build query conditions
    const conditions = [];
    
    if (action && action !== 'all') {
      conditions.push(eq(auditLogs.action, action));
    }
    
    if (role && role !== 'all') {
      conditions.push(eq(auditLogs.role, role));
    }
    
    if (startDate) {
      try {
        const startDateTime = new Date(startDate);
        if (!isNaN(startDateTime.getTime())) {
          conditions.push(gte(auditLogs.timestamp, startDateTime));
        }
      } catch (error) {
        console.warn('Invalid startDate:', startDate);
      }
    }
    
    if (endDate) {
      try {
        const endDateTime = new Date(endDate);
        if (!isNaN(endDateTime.getTime())) {
          conditions.push(lte(auditLogs.timestamp, endDateTime));
        }
      } catch (error) {
        console.warn('Invalid endDate:', endDate);
      }
    }
    
    console.log('Audit API - Conditions:', conditions);
    
    // Execute query using Drizzle ORM
    let result;
    if (conditions.length > 0) {
      result = await db.select().from(auditLogs).where(and(...conditions)).orderBy(desc(auditLogs.timestamp));
    } else {
      result = await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp));
    }
    
    // Process the logs to handle JSON details
    const logs = result.map(log => {
      // Try to parse details as JSON if it looks like JSON
      if (log.details && typeof log.details === 'string' && 
          (log.details.startsWith('{') || log.details.startsWith('['))) {
        try {
          return {
            ...log,
            details: JSON.parse(log.details)
          };
        } catch (e) {
          // If parsing fails, return the original string
          return log;
        }
      }
      return log;
    });
    
    // Return the logs
    return NextResponse.json({ logs });
    
  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json({ error: 'Failed to fetch audit logs' }, { status: 500 });
  }
}

export async function auditHandler(req: NextRequest) {
  return GET(req);
}