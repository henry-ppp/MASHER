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
    const actor = url.searchParams.get('actor');
    const role = url.searchParams.get('role');
    const startDate = url.searchParams.get('startDate');
    const endDate = url.searchParams.get('endDate');
    
    // Build query conditions
    const conditions = [];
    
    if (actor && actor !== 'all') {
      conditions.push(eq(auditLogs.actor, actor));
    }
    
    if (role && role !== 'all') {
      conditions.push(eq(auditLogs.role, role));
    }
    
    if (startDate) {
      conditions.push(gte(auditLogs.timestamp, new Date(`${startDate}T00:00:00Z`)));
    }
    
    if (endDate) {
      conditions.push(lte(auditLogs.timestamp, new Date(`${endDate}T23:59:59Z`)));
    }
    
    // Execute query using Drizzle ORM
    const result = conditions.length > 0 
      ? await db.select().from(auditLogs).where(and(...conditions)).orderBy(desc(auditLogs.timestamp))
      : await db.select().from(auditLogs).orderBy(desc(auditLogs.timestamp));
    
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