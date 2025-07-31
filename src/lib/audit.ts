import { db } from '@/db';
import { auditLogs } from '@/db/schema/audit';
import { auditLogger } from '@/lib/logger';

interface AuditEventParams {
  actor: string;
  role: string;
  action: string;
  target: string;
  details: string | object;
}

export async function logAuditEvent({
  actor,
  role,
  action,
  target,
  details
}: AuditEventParams): Promise<void> {
  const startTime = Date.now();
  
  try {
    // 1. Console logging for audit events
    auditLogger.info({
      event: 'audit',
      actor,
      role,
      action,
      target,
      details,
      timestamp: new Date().toISOString(),
      duration: 0 // Will be updated after DB operation
    });

    // 2. Database storage for UI relationships using Drizzle
    const detailsStr = typeof details === 'object' ? JSON.stringify(details) : details;
    
    // Extract beforeState and afterState from details if they exist
    const beforeState = typeof details === 'object' && details !== null ? (details as any).beforeState : null;
    const afterState = typeof details === 'object' && details !== null ? (details as any).afterState : null;
    
    // Use a try-catch specifically for the database insert
    try {
      await db.insert(auditLogs).values({
        tableName: 'audit_logs', // Required field
        actor,
        role,
        action,
        target,
        beforeState,
        afterState,
        timestamp: new Date()
      });
      
      // 3. Log successful completion with duration
      const duration = Date.now() - startTime;
      auditLogger.info({
        event: 'audit_success',
        duration,
        actor,
        action,
        target
      });
      
    } catch (dbError) {
      // Log database error but don't fail the audit logging
      const duration = Date.now() - startTime;
      
      auditLogger.warn({
        event: 'audit_db_failure',
        error: dbError instanceof Error ? dbError.message : 'Unknown database error',
        duration,
        actor,
        action,
        target,
        message: 'Database audit logging failed, but console logging succeeded'
      });
      
      // Don't re-throw - we still have console logging
      console.warn('Database audit logging failed:', dbError);
    }
    
  } catch (error) {
    const duration = Date.now() - startTime;
    
    // Log failure to console with detailed error information
    auditLogger.error({
      event: 'audit_failure',
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      duration,
      actor,
      action,
      target,
      details: typeof details === 'object' ? JSON.stringify(details) : details
    });
    
    // Don't throw - keep main operation working
    console.error('Error logging audit event:', error);
  }
}