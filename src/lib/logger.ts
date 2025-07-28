// Dynamic import to handle module resolution issues
let pino: any;
let logger: any;
let auditLogger: any;
let dbLogger: any;
let apiLogger: any;
let authLogger: any;
let csvLogger: any;

try {
  // Try to import pino
  pino = require('pino');
  
  // Create base logger configuration
  const baseConfig = {
    name: 'ta-scheduler',
    level: process.env.LOG_LEVEL || 'info',
    timestamp: pino.stdTimeFunctions.isoTime,
  };

  // Development configuration with pretty printing
  const devConfig = {
    ...baseConfig,
    transport: {
      target: 'pino-pretty',
      options: {
        colorize: true,
        translateTime: 'SYS:standard',
        ignore: 'pid,hostname',
      },
    },
  };

  // Production configuration with file output
  const prodConfig = {
    ...baseConfig,
    transport: {
      target: 'pino/file',
      options: {
        destination: './logs/app.log',
        mkdir: true,
      },
    },
  };

  // Create logger based on environment
  logger = process.env.NODE_ENV === 'production' 
    ? pino(prodConfig)
    : pino(devConfig);

  // Create specialized child loggers
  auditLogger = logger.child({ module: 'audit' });
  dbLogger = logger.child({ module: 'database' });
  apiLogger = logger.child({ module: 'api' });
  authLogger = logger.child({ module: 'auth' });
  csvLogger = logger.child({ module: 'csv' });

} catch (error) {
  // Fallback to console if pino is not available
  console.warn('Pino not available, falling back to console logging');
  
  const createFallbackLogger = (module: string) => ({
    info: (msg: any) => console.log(`[${module}] INFO:`, msg),
    warn: (msg: any) => console.warn(`[${module}] WARN:`, msg),
    error: (msg: any) => console.error(`[${module}] ERROR:`, msg),
    debug: (msg: any) => console.debug(`[${module}] DEBUG:`, msg),
    child: (context: any) => createFallbackLogger(`${module}:${Object.values(context).join(':')}`)
  });

  logger = createFallbackLogger('app');
  auditLogger = createFallbackLogger('audit');
  dbLogger = createFallbackLogger('database');
  apiLogger = createFallbackLogger('api');
  authLogger = createFallbackLogger('auth');
  csvLogger = createFallbackLogger('csv');
}

// Export types for TypeScript
export type Logger = typeof logger;
export type AuditLogger = typeof auditLogger;

export { logger, auditLogger, dbLogger, apiLogger, authLogger, csvLogger }; 