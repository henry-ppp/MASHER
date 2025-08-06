import { ApplicationDeadlineProcessor, ApplicationDeadlineAuditLog } from '@/lib/audit-processors/application-deadline-processor';
import { ProcessedAuditLog } from '@/lib/audit-service';

describe('ApplicationDeadlineProcessor', () => {
  const mockProcessedLog: ProcessedAuditLog = {
    id: 'test-id',
    tableName: 'terms',
    action: 'UPDATE',
    actor: 'admin@example.com',
    role: 'admin',
    target: 'Application_Deadline',
    timestamp: '2024-01-01T00:00:00Z',
    beforeState: {
      id: 'term-123',
      code: '2024-25-W1',
      name: 'Winter Term 1, 2024-25 Session',
      applicationDeadline: '2024-08-15T23:59:00Z'
    },
    afterState: {
      additionalDetails: {
        termId: 'term-123',
        applicationDeadline: '2024-09-01T23:59:00Z'
      },
      afterState: {
        id: 'term-123',
        code: '2024-25-W1',
        name: 'Winter Term 1, 2024-25 Session',
        applicationDeadline: '2024-09-01T23:59:00Z'
      }
    }
  };

  describe('processApplicationDeadlineLogs', () => {
    it('should process application deadline logs correctly', () => {
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([mockProcessedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'test-id',
        tableName: 'terms',
        action: 'UPDATE',
        actor: 'admin@example.com',
        role: 'admin',
        target: 'Application_Deadline',
        timestamp: '2024-01-01T00:00:00Z',
        termId: 'term-123',
        termCode: '2024-25-W1',
        termName: 'Winter Term 1, 2024-25 Session',
        applicationDeadline: '2024-09-01T23:59:00Z',
        previousDeadline: '2024-08-15T23:59:00Z',
        academicYear: '2024-25',
        termType: 'W1'
      });
    });

    it('should handle logs with missing afterState', () => {
      const logWithoutAfterState = { ...mockProcessedLog, afterState: null };
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([logWithoutAfterState]);
      
      expect(result).toHaveLength(1);
      expect(result[0].termId).toBeUndefined();
      expect(result[0].applicationDeadline).toBeUndefined();
    });

    it('should handle logs with partial afterState data', () => {
      const partialLog = {
        ...mockProcessedLog,
        afterState: {
          additionalDetails: {
            termId: 'term-123'
          }
        }
      };
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([partialLog]);
      
      expect(result[0].termId).toBe('term-123');
      expect(result[0].applicationDeadline).toBeUndefined();
    });

    it('should extract academic year and term type from code', () => {
      const logWithDifferentCode = {
        ...mockProcessedLog,
        beforeState: {
          ...mockProcessedLog.beforeState,
          code: '2025-26-S2'
        },
        afterState: {
          ...mockProcessedLog.afterState,
          afterState: {
            ...mockProcessedLog.afterState.afterState,
            code: '2025-26-S2'
          }
        }
      };
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([logWithDifferentCode]);
      
      expect(result[0].academicYear).toBe('2025-26');
      expect(result[0].termType).toBe('S2');
    });

    it('should calculate deadline status correctly', () => {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + 5); // 5 days from now (within 7 days for 'urgent')
      
      const logWithFutureDeadline = {
        ...mockProcessedLog,
        afterState: {
          ...mockProcessedLog.afterState,
          afterState: {
            ...mockProcessedLog.afterState.afterState,
            applicationDeadline: futureDate.toISOString()
          }
        }
      };
      
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([logWithFutureDeadline]);
      expect(result[0].deadlineStatus).toBe('urgent');
    });

    it('should handle null application deadline', () => {
      const logWithNullDeadline = {
        ...mockProcessedLog,
        afterState: {
          ...mockProcessedLog.afterState,
          afterState: {
            ...mockProcessedLog.afterState.afterState,
            applicationDeadline: null
          }
        }
      };
      
      const result = ApplicationDeadlineProcessor.processApplicationDeadlineLogs([logWithNullDeadline]);
      expect(result[0].deadlineStatus).toBe('none');
    });
  });

  describe('formatApplicationDeadlineLogs', () => {
    it('should format application deadline logs for display', () => {
      const processedLog: ApplicationDeadlineAuditLog = {
        ...mockProcessedLog,
        termId: 'term-123',
        termCode: '2024-25-W1',
        termName: 'Winter Term 1, 2024-25 Session',
        applicationDeadline: '2024-09-01T23:59:00Z',
        previousDeadline: '2024-08-15T23:59:00Z',
        academicYear: '2024-25',
        termType: 'W1',
        deadlineStatus: 'urgent'
      };

      const result = ApplicationDeadlineProcessor.formatApplicationDeadlineLogs([processedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0].details).toMatchObject({
        TermID: 'term-123',
        TermCode: '2024-25-W1',
        TermName: 'Winter Term 1, 2024-25 Session',
        AcademicYear: '2024-25',
        TermType: 'W1',
        ApplicationDeadline: '2024-09-01T23:59:00Z',
        PreviousDeadline: '2024-08-15T23:59:00Z',
        DeadlineStatus: 'urgent'
      });
    });

    it('should handle logs with missing optional fields', () => {
      const minimalLog: ApplicationDeadlineAuditLog = {
        ...mockProcessedLog,
        termId: 'term-123',
        termCode: '2024-25-W1'
      };

      const result = ApplicationDeadlineProcessor.formatApplicationDeadlineLogs([minimalLog]);
      
      expect(result[0].details).toMatchObject({
        TermID: 'term-123',
        TermCode: '2024-25-W1'
      });
      expect(result[0].details.TermName).toBeUndefined();
      expect(result[0].details.ApplicationDeadline).toBeUndefined();
    });
  });

  describe('getApplicationDeadlineFilters', () => {
    it('should return correct filters for application deadlines', () => {
      const filters = ApplicationDeadlineProcessor.getApplicationDeadlineFilters();
      
      expect(filters).toEqual({
        target: 'Application_Deadline'
      });
    });
  });

  describe('getApplicationDeadlineOptions', () => {
    it('should return correct options for application deadlines', () => {
      const options = ApplicationDeadlineProcessor.getApplicationDeadlineOptions();
      
      expect(options).toEqual({
        limit: 50,
        offset: 0,
        orderBy: 'desc',
        orderByField: 'timestamp'
      });
    });
  });
}); 