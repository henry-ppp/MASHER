import { InstructorAssignmentProcessor } from '../../../../lib/audit-processors/instructor-assignment-processor';

describe('InstructorAssignmentProcessor', () => {
  it('should have required static methods', () => {
    expect(typeof InstructorAssignmentProcessor.processInstructorAssignmentLogs).toBe('function');
    expect(typeof InstructorAssignmentProcessor.formatInstructorAssignmentLogs).toBe('function');
    expect(typeof InstructorAssignmentProcessor.getInstructorAssignmentFilters).toBe('function');
    expect(typeof InstructorAssignmentProcessor.getInstructorAssignmentOptions).toBe('function');
  });

  it('should process instructor assignment logs correctly', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'Instructor_Assignment',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: 'unassigned',
        afterState: {
          additionalDetails: {
            instructorName: 'Dr. John Smith',
            instructorUserId: 'user-123',
            instructorEmail: 'john.smith@ubc.ca',
            courseCode: 'COSC',
            courseNumber: '322',
            courseTitle: 'Software Engineering',
            section: '001',
            termCode: '2025-26-W1',
            termName: 'Winter Term 1, 2025-26 Session',
            offeringId: 'offering-123',
            assignmentId: 'assignment-123'
          }
        }
      }
    ];

    const processed = InstructorAssignmentProcessor.processInstructorAssignmentLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].instructorName).toBe('Dr. John Smith');
    expect(processed[0].instructorUserId).toBe('user-123');
    expect(processed[0].instructorEmail).toBe('john.smith@ubc.ca');
    expect(processed[0].courseCode).toBe('COSC');
    expect(processed[0].courseNumber).toBe('322');
    expect(processed[0].courseTitle).toBe('Software Engineering');
    expect(processed[0].section).toBe('001');
    expect(processed[0].termCode).toBe('2025-26-W1');
    expect(processed[0].termName).toBe('Winter Term 1, 2025-26 Session');
    expect(processed[0].offeringId).toBe('offering-123');
    expect(processed[0].assignmentId).toBe('assignment-123');
  });

  it('should process instructor removal logs correctly', () => {
    const mockLogs = [
      {
        id: '2',
        tableName: 'audit_logs',
        action: 'DELETE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'Instructor_Assignment',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: 'assigned',
        afterState: {
          additionalDetails: {
            instructorName: 'Dr. Jane Doe',
            instructorUserId: 'user-456',
            instructorEmail: 'jane.doe@ubc.ca',
            courseCode: 'MATH',
            courseNumber: '101',
            courseTitle: 'Calculus I',
            section: '002',
            termCode: '2025-26-W1',
            termName: 'Winter Term 1, 2025-26 Session',
            offeringId: 'offering-456',
            assignmentId: 'assignment-456'
          }
        }
      }
    ];

    const processed = InstructorAssignmentProcessor.processInstructorAssignmentLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].instructorName).toBe('Dr. Jane Doe');
    expect(processed[0].instructorUserId).toBe('user-456');
    expect(processed[0].instructorEmail).toBe('jane.doe@ubc.ca');
    expect(processed[0].courseCode).toBe('MATH');
    expect(processed[0].courseNumber).toBe('101');
    expect(processed[0].courseTitle).toBe('Calculus I');
    expect(processed[0].section).toBe('002');
    expect(processed[0].termCode).toBe('2025-26-W1');
    expect(processed[0].termName).toBe('Winter Term 1, 2025-26 Session');
    expect(processed[0].offeringId).toBe('offering-456');
    expect(processed[0].assignmentId).toBe('assignment-456');
  });

  it('should format instructor assignment logs for display', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'Instructor_Assignment',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: 'unassigned',
        afterState: 'assigned',
        instructorName: 'Dr. John Smith',
        instructorUserId: 'user-123',
        instructorEmail: 'john.smith@ubc.ca',
        courseCode: 'COSC',
        courseNumber: '322',
        courseTitle: 'Software Engineering',
        section: '001',
        termCode: '2025-26-W1',
        termName: 'Winter Term 1, 2025-26 Session',
        offeringId: 'offering-123',
        assignmentId: 'assignment-123'
      }
    ];

    const formatted = InstructorAssignmentProcessor.formatInstructorAssignmentLogs(mockLogs);
    expect(formatted).toHaveLength(1);
    expect(formatted[0].details.Instructor).toBe('Dr. John Smith');
    expect(formatted[0].details.Course).toBe('COSC 322');
    expect(formatted[0].details.Section).toBe('001');
    expect(formatted[0].details.Term).toBe('2025-26-W1');
    expect(formatted[0].details['Course Title']).toBe('Software Engineering');
    expect(formatted[0].details['Term Name']).toBe('Winter Term 1, 2025-26 Session');
  });

  it('should return correct instructor assignment filters', () => {
    const filters = InstructorAssignmentProcessor.getInstructorAssignmentFilters();
    expect(filters.target).toBe('Instructor_Assignment');
  });

  it('should return correct instructor assignment options', () => {
    const options = InstructorAssignmentProcessor.getInstructorAssignmentOptions();
    expect(options.limit).toBe(50);
    expect(options.orderBy).toBe('desc');
    expect(options.orderByField).toBe('timestamp');
  });
}); 