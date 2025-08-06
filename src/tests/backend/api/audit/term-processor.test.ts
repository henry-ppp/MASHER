import { TermProcessor, TermAuditLog } from '@/lib/audit-processors/term-processor';
import { ProcessedAuditLog } from '@/lib/audit-service';

describe('TermProcessor', () => {
  const mockProcessedLog: ProcessedAuditLog = {
    id: 'test-id',
    tableName: 'terms',
    action: 'UPDATE',
    actor: 'admin@example.com',
    role: 'admin',
    target: 'Term',
    timestamp: '2024-01-01T00:00:00Z',
    beforeState: {
      id: 'term-123',
      code: '2024-25-W1',
      name: 'Winter Term 1, 2024-25 Session',
      startDate: '2024-09-02T00:00:00Z',
      endDate: '2024-12-19T00:00:00Z',
      applicationDeadline: null
    },
    afterState: {
      id: 'term-123',
      code: '2024-25-W1',
      name: 'Winter Term 1, 2024-25 Session',
      startDate: '2024-09-03T00:00:00Z',
      endDate: '2024-12-20T00:00:00Z',
      applicationDeadline: null
    }
  };

  describe('processTermLogs', () => {
    it('should process term logs correctly', () => {
      const result = TermProcessor.processTermLogs([mockProcessedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'test-id',
        tableName: 'terms',
        action: 'UPDATE',
        actor: 'admin@example.com',
        role: 'admin',
        target: 'Term',
        timestamp: '2024-01-01T00:00:00Z',
        termId: 'term-123',
        termCode: '2024-25-W1',
        termName: 'Winter Term 1, 2024-25 Session',
        startDate: '2024-09-03T00:00:00Z',
        endDate: '2024-12-20T00:00:00Z',
        academicYear: '2024-25',
        termType: 'W1'
      });
    });

    it('should handle logs with missing afterState', () => {
      const logWithoutAfterState = { ...mockProcessedLog, afterState: null };
      const result = TermProcessor.processTermLogs([logWithoutAfterState]);
      
      expect(result).toHaveLength(1);
      expect(result[0].termId).toBeUndefined();
      expect(result[0].termCode).toBeUndefined();
    });

    it('should handle logs with partial afterState data', () => {
      const partialLog = {
        ...mockProcessedLog,
        afterState: {
          id: 'term-123',
          code: '2024-25-W1'
        }
      };
      const result = TermProcessor.processTermLogs([partialLog]);
      
      expect(result[0].termId).toBe('term-123');
      expect(result[0].termCode).toBe('2024-25-W1');
      expect(result[0].academicYear).toBe('2024-25');
      expect(result[0].termType).toBe('W1');
      expect(result[0].termName).toBeUndefined();
      expect(result[0].startDate).toBeUndefined();
    });

    it('should extract academic year and term type from code', () => {
      const logWithDifferentCode = {
        ...mockProcessedLog,
        afterState: {
          ...mockProcessedLog.afterState,
          code: '2025-26-S2'
        }
      };
      const result = TermProcessor.processTermLogs([logWithDifferentCode]);
      
      expect(result[0].academicYear).toBe('2025-26');
      expect(result[0].termType).toBe('S2');
    });
  });

  describe('formatTermLogs', () => {
    it('should format term logs for display', () => {
      const processedLog: TermAuditLog = {
        ...mockProcessedLog,
        termId: 'term-123',
        termCode: '2024-25-W1',
        termName: 'Winter Term 1, 2024-25 Session',
        startDate: '2024-09-03T00:00:00Z',
        endDate: '2024-12-20T00:00:00Z',
        academicYear: '2024-25',
        termType: 'W1'
      };

      const result = TermProcessor.formatTermLogs([processedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0].details).toMatchObject({
        TermID: 'term-123',
        TermCode: '2024-25-W1',
        TermName: 'Winter Term 1, 2024-25 Session',
        AcademicYear: '2024-25',
        TermType: 'W1',
        StartDate: '2024-09-03T00:00:00Z',
        EndDate: '2024-12-20T00:00:00Z'
      });
    });

    it('should handle logs with missing optional fields', () => {
      const minimalLog: TermAuditLog = {
        ...mockProcessedLog,
        termId: 'term-123',
        termCode: '2024-25-W1'
      };

      const result = TermProcessor.formatTermLogs([minimalLog]);
      
      expect(result[0].details).toMatchObject({
        TermID: 'term-123',
        TermCode: '2024-25-W1'
      });
      expect(result[0].details.TermName).toBeUndefined();
      expect(result[0].details.StartDate).toBeUndefined();
    });
  });

  describe('getTermFilters', () => {
    it('should return correct filters for terms', () => {
      const filters = TermProcessor.getTermFilters();
      
      expect(filters).toEqual({
        target: 'Term'
      });
    });
  });

  describe('getTermOptions', () => {
    it('should return correct options for terms', () => {
      const options = TermProcessor.getTermOptions();
      
      expect(options).toEqual({
        limit: 50,
        offset: 0,
        orderBy: 'desc',
        orderByField: 'timestamp'
      });
    });
  });
}); 