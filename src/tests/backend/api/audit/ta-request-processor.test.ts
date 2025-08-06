import { TARequestProcessor, TARequestAuditLog } from '@/lib/audit-processors/ta-request-processor';
import { ProcessedAuditLog } from '@/lib/audit-service';

describe('TARequestProcessor', () => {
  const mockProcessedLog: ProcessedAuditLog = {
    id: 'test-id',
    tableName: 'ta_requests',
    action: 'CREATE',
    actor: 'test@example.com',
    role: 'instructor',
    target: 'Ta_Request',
    timestamp: '2024-01-01T00:00:00Z',
    beforeState: null,
    afterState: {
      id: 'request-123',
      offeringId: 'offering-456',
      requestedBy: 'user-789',
      status: 'draft',
      numberOfTAs: 2,
      totalHours: 100,
      requiredSkills: ['JavaScript', 'React'],
      instructorName: 'Dr. Smith',
      courseCode: 'COSC 499',
      termName: 'Fall 2024'
    }
  };

  describe('processTARequestLogs', () => {
    it('should process TA request logs correctly', () => {
      const result = TARequestProcessor.processTARequestLogs([mockProcessedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0]).toMatchObject({
        id: 'test-id',
        tableName: 'ta_requests',
        action: 'CREATE',
        actor: 'test@example.com',
        role: 'instructor',
        target: 'Ta_Request',
        timestamp: '2024-01-01T00:00:00Z',
        requestId: 'request-123',
        offeringId: 'offering-456',
        requestedBy: 'user-789',
        status: 'draft',
        numberOfTAs: 2,
        totalHours: 100,
        requiredSkills: ['JavaScript', 'React'],
        instructorName: 'Dr. Smith',
        courseCode: 'COSC 499',
        termName: 'Fall 2024'
      });
    });

    it('should handle logs with missing afterState', () => {
      const logWithoutAfterState = { ...mockProcessedLog, afterState: null };
      const result = TARequestProcessor.processTARequestLogs([logWithoutAfterState]);
      
      expect(result).toHaveLength(1);
      expect(result[0].requestId).toBeUndefined();
      expect(result[0].offeringId).toBeUndefined();
    });

    it('should handle logs with partial afterState data', () => {
      const partialLog = {
        ...mockProcessedLog,
        afterState: {
          id: 'request-123',
          status: 'draft'
        }
      };
      const result = TARequestProcessor.processTARequestLogs([partialLog]);
      
      expect(result[0].requestId).toBe('request-123');
      expect(result[0].status).toBe('draft');
      expect(result[0].numberOfTAs).toBeUndefined();
      expect(result[0].totalHours).toBeUndefined();
    });
  });

  describe('formatTARequestLogs', () => {
    it('should format TA request logs for display', () => {
      const processedLog: TARequestAuditLog = {
        ...mockProcessedLog,
        requestId: 'request-123',
        status: 'draft',
        numberOfTAs: 2,
        totalHours: 100,
        courseCode: 'COSC 499',
        termName: 'Fall 2024',
        instructorName: 'Dr. Smith'
      };

      const result = TARequestProcessor.formatTARequestLogs([processedLog]);
      
      expect(result).toHaveLength(1);
      expect(result[0].details).toMatchObject({
        RequestID: 'request-123',
        Status: 'draft',
        NumberOfTAs: 2,
        TotalHours: 100,
        Course: 'COSC 499',
        Term: 'Fall 2024',
        Instructor: 'Dr. Smith'
      });
    });

    it('should handle logs with missing optional fields', () => {
      const minimalLog: TARequestAuditLog = {
        ...mockProcessedLog,
        requestId: 'request-123',
        status: 'draft'
      };

      const result = TARequestProcessor.formatTARequestLogs([minimalLog]);
      
      expect(result[0].details).toMatchObject({
        RequestID: 'request-123',
        Status: 'draft'
      });
      expect(result[0].details.NumberOfTAs).toBeUndefined();
      expect(result[0].details.TotalHours).toBeUndefined();
    });
  });

  describe('getTARequestFilters', () => {
    it('should return correct filters for TA requests', () => {
      const filters = TARequestProcessor.getTARequestFilters();
      
      expect(filters).toEqual({
        target: 'Ta_Request'
      });
    });
  });

  describe('getTARequestOptions', () => {
    it('should return correct options for TA requests', () => {
      const options = TARequestProcessor.getTARequestOptions();
      
      expect(options).toEqual({
        limit: 50,
        offset: 0,
        orderBy: 'desc',
        orderByField: 'timestamp'
      });
    });
  });
}); 