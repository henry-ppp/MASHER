import { NextRequest, NextResponse } from 'next/server';
import { withApiAuditLog } from '@/utils/withAuditLog';
import { db } from '@/db';
import { auditLogs } from '@/db/schema/audit';

export async function POST(req: NextRequest) {
  try {
    // Test user context
    const userContext = {
      id: 'test-user-123',
      email: 'test@example.com',
      roles: ['admin']
    };

    // Test audit logging
    const result = await withApiAuditLog(
      async () => {
        // Simple operation that should succeed
        return { success: true, timestamp: new Date().toISOString() };
      },
      userContext,
      'TEST',
      'Audit Test',
      (result) => ({
        testResult: result,
        message: 'This is a test audit log entry',
        timestamp: new Date().toISOString()
      }),
      {
        skipAuditOnError: true,
        logErrors: true
      }
    );

    // Also try to directly query audit logs to see if they exist
    const auditLogCount = await db.select().from(auditLogs);
    
    return NextResponse.json({
      success: true,
      result,
      auditLogCount: auditLogCount.length,
      message: 'Audit test completed successfully'
    });

  } catch (error) {
    console.error('Audit test error:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined
    }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  try {
    // Get recent audit logs
    const recentLogs = await db
      .select()
      .from(auditLogs)
      .orderBy(auditLogs.timestamp)
      .limit(10);

    return NextResponse.json({
      success: true,
      auditLogs: recentLogs,
      count: recentLogs.length
    });

  } catch (error) {
    console.error('Error fetching audit logs:', error);
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error'
    }, { status: 500 });
  }
} 