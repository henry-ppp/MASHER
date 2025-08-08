import { AuditService } from '../../../../lib/audit-service';

describe('AuditService', () => {
  it('should have required static methods', () => {
    expect(typeof AuditService.fetchAuditLogs).toBe('function');
    expect(typeof AuditService.processBasicLogs).toBe('function');
    expect(typeof AuditService.formatResponse).toBe('function');
    expect(typeof AuditService.getTotalCount).toBe('function');
  });

  it('should process basic logs correctly', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'UPDATE',
        actor: 'test@ubc.ca',
        role: 'student',
        target: 'Ta_Application',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: 'draft',
        afterState: { applicantName: 'Test User' }
      }
    ];

    const processed = AuditService.processBasicLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].actor).toBe('test@ubc.ca');
    expect(processed[0].target).toBe('Ta_Application');
  });

  it('should format response correctly', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'UPDATE',
        actor: 'test@ubc.ca',
        role: 'student',
        target: 'Ta_Application',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: 'draft',
        afterState: 'submitted'
      }
    ];
    const response = AuditService.formatResponse(mockLogs, 10);
    
    expect(response.logs).toHaveLength(1);
    expect(response.pagination.total).toBe(10);
    expect(response.pagination.count).toBe(1);
    expect(response.pagination.hasMore).toBe(true);
  });
}); 