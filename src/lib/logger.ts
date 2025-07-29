// Console-based logger - sufficient for current needs (250-500 users)
// Can upgrade to pino later if performance becomes critical
const createLogger = (module: string) => ({
  info: (msg: any, ...args: any[]) => console.log(`[${module}] INFO:`, msg, ...args),
  warn: (msg: any, ...args: any[]) => console.warn(`[${module}] WARN:`, msg, ...args),
  error: (msg: any, ...args: any[]) => console.error(`[${module}] ERROR:`, msg, ...args),
  debug: (msg: any, ...args: any[]) => console.debug(`[${module}] DEBUG:`, msg, ...args),
  child: (context: any) => createLogger(`${module}:${Object.values(context).join(':')}`)
});

// Create loggers
const logger = createLogger('app');
const auditLogger = createLogger('audit');
const dbLogger = createLogger('database');
const apiLogger = createLogger('api');
const authLogger = createLogger('auth');
const csvLogger = createLogger('csv');

// Export types for TypeScript
export type Logger = typeof logger;
export type AuditLogger = typeof auditLogger;

export { logger, auditLogger, dbLogger, apiLogger, authLogger, csvLogger }; 