import { AuditService } from '../../../../lib/audit-service';
import { TAApplicationProcessor } from '../../../../lib/audit-processors/ta-application-processor';
import { TAAssignmentProcessor } from '../../../../lib/audit-processors/ta-assignment-processor';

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

  describe('TAAssignmentProcessor', () => {
    it('should have required static methods', () => {
      expect(typeof TAAssignmentProcessor.processTAAssignmentLogs).toBe('function');
      expect(typeof TAAssignmentProcessor.formatTAAssignmentLogs).toBe('function');
      expect(typeof TAAssignmentProcessor.getTAAssignmentFilters).toBe('function');
      expect(typeof TAAssignmentProcessor.getTAAssignmentOptions).toBe('function');
    });

    it('should process TA assignment logs correctly', () => {
      const mockLogs = [
        {
          id: '1',
          tableName: 'audit_logs',
          action: 'CREATE',
          actor: 'scheduler@ubc.ca',
          role: 'ta_scheduler',
          target: 'Ta_Assignment',
          timestamp: '2025-01-01T00:00:00.000Z',
          beforeState: 'unassigned',
          afterState: {
            additionalDetails: {
              taName: 'John Doe',
              courseCode: 'COSC',
              courseNumber: '322',
              section: '001',
              instructorName: 'Dr. Smith',
              termCode: '2025-26-W1',
              dutyName: 'Lab Supervision',
              assignedHours: 10
            }
          }
        }
      ];

      const processed = TAAssignmentProcessor.processTAAssignmentLogs(mockLogs);
      expect(processed).toHaveLength(1);
      expect(processed[0].taName).toBe('John Doe');
      expect(processed[0].courseCode).toBe('COSC');
      expect(processed[0].courseNumber).toBe('322');
      expect(processed[0].section).toBe('001');
      expect(processed[0].instructorName).toBe('Dr. Smith');
      expect(processed[0].termCode).toBe('2025-26-W1');
      expect(processed[0].dutyName).toBe('Lab Supervision');
      expect(processed[0].assignedHours).toBe(10);
    });

    it('should format TA assignment logs for display', () => {
      const mockLogs = [
        {
          id: '1',
          tableName: 'audit_logs',
          action: 'CREATE',
          actor: 'scheduler@ubc.ca',
          role: 'ta_scheduler',
          target: 'Ta_Assignment',
          timestamp: '2025-01-01T00:00:00.000Z',
          beforeState: 'unassigned',
          afterState: 'assigned',
          taName: 'John Doe',
          courseCode: 'COSC',
          courseNumber: '322',
          section: '001',
          instructorName: 'Dr. Smith',
          termCode: '2025-26-W1',
          dutyName: 'Lab Supervision',
          assignedHours: 10
        }
      ];

      const formatted = TAAssignmentProcessor.formatTAAssignmentLogs(mockLogs);
      expect(formatted).toHaveLength(1);
      expect(formatted[0].details.TA).toBe('John Doe');
      expect(formatted[0].details.Course).toBe('COSC 322');
      expect(formatted[0].details.Section).toBe('001');
      expect(formatted[0].details.Instructor).toBe('Dr. Smith');
      expect(formatted[0].details.Term).toBe('2025-26-W1');
      expect(formatted[0].details.Duty).toBe('Lab Supervision');
      expect(formatted[0].details.Hours).toBe('10h/week');
    });

    it('should return correct TA assignment filters', () => {
      const filters = TAAssignmentProcessor.getTAAssignmentFilters();
      expect(filters.target).toBe('Ta_Assignment');
    });

    it('should return correct TA assignment options', () => {
      const options = TAAssignmentProcessor.getTAAssignmentOptions();
      expect(options.limit).toBe(50);
      expect(options.orderBy).toBe('desc');
      expect(options.orderByField).toBe('timestamp');
    });
  });
}); 