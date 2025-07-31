import { AuditService } from '../lib/audit-service';
import { TAApplicationProcessor } from '../lib/audit-processors/ta-application-processor';

describe('Audit Architecture', () => {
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
      const mockLogs = [{ id: '1', actor: 'test@ubc.ca' }];
      const response = AuditService.formatResponse(mockLogs, 10);
      
      expect(response.logs).toHaveLength(1);
      expect(response.pagination.total).toBe(10);
      expect(response.pagination.count).toBe(1);
      expect(response.pagination.hasMore).toBe(true);
    });
  });

  describe('TAApplicationProcessor', () => {
    it('should have required static methods', () => {
      expect(typeof TAApplicationProcessor.processTAApplicationLogs).toBe('function');
      expect(typeof TAApplicationProcessor.formatTAApplicationLogs).toBe('function');
      expect(typeof TAApplicationProcessor.getTAApplicationFilters).toBe('function');
      expect(typeof TAApplicationProcessor.getTAApplicationOptions).toBe('function');
    });

    it('should process TA application logs correctly', () => {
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
          afterState: {
            additionalDetails: {
              applicantName: 'Test User',
              preferredTerms: ['2025-26-W1'],
              studentNumber: '12345678'
            }
          }
        }
      ];

      const processed = TAApplicationProcessor.processTAApplicationLogs(mockLogs);
      expect(processed).toHaveLength(1);
      expect(processed[0].applicantName).toBe('Test User');
      expect(processed[0].preferredTerms).toEqual(['2025-26-W1']);
      expect(processed[0].studentNumber).toBe('12345678');
    });

    it('should format TA application logs for display', () => {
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
          afterState: 'submitted',
          applicantName: 'Test User',
          preferredTerms: ['2025-26-W1'],
          studentNumber: '12345678'
        }
      ];

      const formatted = TAApplicationProcessor.formatTAApplicationLogs(mockLogs);
      expect(formatted).toHaveLength(1);
      expect(formatted[0].details.Applicant).toBe('Test User');
      expect(formatted[0].details.Term).toBe('2025-26-W1');
      expect(formatted[0].details.StudentNumber).toBe('12345678');
    });

    it('should return correct TA application filters', () => {
      const filters = TAApplicationProcessor.getTAApplicationFilters();
      expect(filters.target).toBe('Ta_Application');
    });

    it('should return correct TA application options', () => {
      const options = TAApplicationProcessor.getTAApplicationOptions();
      expect(options.limit).toBe(50);
      expect(options.orderBy).toBe('desc');
      expect(options.orderByField).toBe('timestamp');
    });
  });
}); 