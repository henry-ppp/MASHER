import { TAAssignmentProcessor } from '../../../../lib/audit-processors/ta-assignment-processor';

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