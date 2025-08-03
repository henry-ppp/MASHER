import { NextRequest, NextResponse } from 'next/server';
import { logger, auditLogger, csvLogger } from '@/lib/logger';

export async function GET(request: NextRequest) {
  const startTime = Date.now();
  
  try {
    // Test basic logging with clear messages
    logger.info('=== CONSOLE LOGGING TEST STARTED ===');
    
    // Test structured logging
    logger.info({
      event: 'test_api_call',
      method: 'GET',
      url: request.url,
      timestamp: new Date().toISOString(),
              message: 'This is a structured log message from console logger'
    });
    
    // Test audit logging
    auditLogger.info({
      event: 'test_audit',
      actor: 'test-user@example.com',
      action: 'TEST_API',
      target: 'test-logging-endpoint',
      details: { 
        test: true, 
        endpoint: '/api/test-logging',
        message: 'This is an audit log entry'
      }
    });
    
    // Test CSV logging
    csvLogger.info({
      event: 'test_csv_logging',
      fileName: 'test.csv',
      fileSize: 1024,
      courseId: 'test-course-123',
      message: 'This is a CSV-related log entry'
    });
    
    // Test error logging
    logger.warn({
      event: 'test_warning',
      message: 'This is a warning message',
      severity: 'medium'
    });
    
    const duration = Date.now() - startTime;
    
    // Log completion
    logger.info({
      event: 'test_api_completed',
      duration,
      status: 'success',
      message: 'Console logging test completed successfully'
    });
    
    logger.info('=== CONSOLE LOGGING TEST COMPLETED ===');
    
    return NextResponse.json({
      success: true,
              message: 'Console logging test completed',
      duration,
      timestamp: new Date().toISOString(),
      logsGenerated: [
        'Basic info log',
        'Structured log with event data',
        'Audit log entry',
        'CSV module log',
        'Warning log',
        'Completion log'
      ]
    });
    
  } catch (error) {
    const duration = Date.now() - startTime;
    
    logger.error({
      event: 'test_api_error',
      error: error instanceof Error ? error.message : 'Unknown error',
      stack: error instanceof Error ? error.stack : undefined,
      duration,
              message: 'Console logging test failed'
    });
    
    return NextResponse.json(
      { error: 'Test failed', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
} 