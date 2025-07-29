import { auditLogger, dbLogger } from '@/lib/logger';
import { logAuditEvent } from '@/lib/audit';

// Types for the wrapper functions
interface UserContext {
  id: string;
  email: string;
  roles: string[];
  preferredName?: string;
  legalFirstName?: string;
}

interface AuditOptions {
  skipAuditOnError?: boolean;
  logErrors?: boolean;
  logPerformance?: boolean;
  includeBeforeState?: boolean;
  includeAfterState?: boolean;
}

interface AuditResult<T> {
  success: boolean;
  data?: T;
  error?: string;
  auditLogged: boolean;
  duration: number;
}

// Helper function to get user display name
function getUserDisplayName(user: UserContext): string {
  return user.preferredName || user.legalFirstName || user.email || 'Unknown User';
}

// Helper function to extract before/after states
function extractStateData<T>(data: T, includeState: boolean): any {
  if (!includeState) return undefined;
  
  try {
    // For database operations, we might want to sanitize sensitive data
    const sanitized = JSON.parse(JSON.stringify(data));
    
    // Remove sensitive fields if they exist
    const sensitiveFields = ['password', 'token', 'secret', 'key'];
    const sanitizeObject = (obj: any): any => {
      if (typeof obj !== 'object' || obj === null) return obj;
      
      if (Array.isArray(obj)) {
        return obj.map(sanitizeObject);
      }
      
      const sanitized: any = {};
      for (const [key, value] of Object.entries(obj)) {
        if (sensitiveFields.some(field => key.toLowerCase().includes(field))) {
          sanitized[key] = '[REDACTED]';
        } else {
          sanitized[key] = sanitizeObject(value);
        }
      }
      return sanitized;
    };
    
    return sanitizeObject(sanitized);
  } catch (error) {
    auditLogger.warn({
      event: 'audit_state_extraction_failed',
      error: error instanceof Error ? error.message : 'Unknown error',
      dataType: typeof data
    });
    return { error: 'Failed to extract state data' };
  }
}

/**
 * Wrapper function for API operations with audit logging
 * This is the main wrapper that handles both the operation and audit logging
 */
export async function withApiAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  action: string,
  target: string,
  detailsExtractor?: (result: T) => any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  const startTime = Date.now();
  const {
    skipAuditOnError = true,
    logErrors = true,
    logPerformance = true,
    includeBeforeState = false,
    includeAfterState = true
  } = options;

  try {
    // Log the start of the operation
    auditLogger.info({
      event: 'audit_operation_start',
      actor: getUserDisplayName(user),
      action,
      target,
      userRoles: user.roles,
      timestamp: new Date().toISOString()
    });

    // Execute the main operation
    const result = await operation();
    const duration = Date.now() - startTime;

    // Extract details for audit log
    const details = detailsExtractor ? detailsExtractor(result) : { success: true };
    
    // Add performance data if requested
    const auditDetails = logPerformance 
      ? { ...details, duration, timestamp: new Date().toISOString() }
      : details;

    // Log the audit event
    try {
      await logAuditEvent({
        actor: getUserDisplayName(user),
        role: user.roles.join(', '),
        action,
        target,
        details: auditDetails
      });

      // Log successful completion
      auditLogger.info({
        event: 'audit_operation_success',
        actor: getUserDisplayName(user),
        action,
        target,
        duration,
        auditLogged: true
      });

      return {
        success: true,
        data: result,
        auditLogged: true,
        duration
      };

    } catch (auditError) {
      // Handle audit logging failure
      auditLogger.warn({
        event: 'audit_logging_failed',
        error: auditError instanceof Error ? auditError.message : 'Unknown audit error',
        actor: getUserDisplayName(user),
        action,
        target,
        duration
      });

      if (!skipAuditOnError) {
        throw auditError;
      }

      return {
        success: true,
        data: result,
        auditLogged: false,
        duration
      };
    }

  } catch (error) {
    const duration = Date.now() - startTime;
    
    // Log the error
    if (logErrors) {
      auditLogger.error({
        event: 'audit_operation_failed',
        error: error instanceof Error ? error.message : 'Unknown error',
        stack: error instanceof Error ? error.stack : undefined,
        actor: getUserDisplayName(user),
        action,
        target,
        duration
      });
    }

    // Try to log the failed operation as an audit event
    try {
      await logAuditEvent({
        actor: getUserDisplayName(user),
        role: user.roles.join(', '),
        action: `${action}_FAILED`,
        target,
        details: {
          error: error instanceof Error ? error.message : 'Unknown error',
          duration,
          timestamp: new Date().toISOString()
        }
      });
    } catch (auditError) {
      auditLogger.warn({
        event: 'audit_failure_logging_failed',
        error: auditError instanceof Error ? auditError.message : 'Unknown audit error',
        originalError: error instanceof Error ? error.message : 'Unknown error'
      });
    }

    return {
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      auditLogged: true,
      duration
    };
  }
}

/**
 * Wrapper specifically for database operations with before/after state tracking
 */
export async function withDbAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  action: string,
  target: string,
  beforeState?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  const {
    includeBeforeState = true,
    includeAfterState = true,
    ...otherOptions
  } = options;

  const detailsExtractor = (result: T) => {
    const details: any = {
      operation: action,
      target,
      timestamp: new Date().toISOString()
    };

    if (includeBeforeState && beforeState) {
      details.beforeState = extractStateData(beforeState, true);
    }

    if (includeAfterState) {
      details.afterState = extractStateData(result, true);
    }

    return details;
  };

  return withApiAuditLog(operation, user, action, target, detailsExtractor, otherOptions);
}

/**
 * Simple wrapper for operations that don't need complex state tracking
 */
export async function withSimpleAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  action: string,
  target: string,
  additionalDetails?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  const detailsExtractor = (result: T) => ({
    operation: action,
    target,
    result: typeof result === 'object' ? 'Object' : typeof result,
    additionalDetails,
    timestamp: new Date().toISOString()
  });

  return withApiAuditLog(operation, user, action, target, detailsExtractor, options);
}

/**
 * Wrapper for read operations (GET requests)
 */
export async function withReadAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  target: string,
  additionalDetails?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  return withSimpleAuditLog(
    operation,
    user,
    'READ',
    target,
    additionalDetails,
    { ...options, logPerformance: false }
  );
}

/**
 * Wrapper for create operations
 */
export async function withCreateAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  target: string,
  createData?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  const detailsExtractor = (result: T) => ({
    operation: 'CREATE',
    target,
    createData: extractStateData(createData, true),
    result: typeof result === 'object' ? 'Object' : typeof result,
    timestamp: new Date().toISOString()
  });

  return withApiAuditLog(operation, user, 'CREATE', target, detailsExtractor, options);
}

/**
 * Wrapper for update operations
 */
export async function withUpdateAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  target: string,
  updateData?: any,
  beforeState?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  return withDbAuditLog(
    operation,
    user,
    'UPDATE',
    target,
    beforeState,
    { ...options, includeBeforeState: true, includeAfterState: true }
  );
}

/**
 * Wrapper for delete operations
 */
export async function withDeleteAuditLog<T>(
  operation: () => Promise<T>,
  user: UserContext,
  target: string,
  beforeState?: any,
  options: AuditOptions = {}
): Promise<AuditResult<T>> {
  return withDbAuditLog(
    operation,
    user,
    'DELETE',
    target,
    beforeState,
    { ...options, includeBeforeState: true, includeAfterState: false }
  );
}

// Export types for use in other files
export type { UserContext, AuditOptions, AuditResult }; 