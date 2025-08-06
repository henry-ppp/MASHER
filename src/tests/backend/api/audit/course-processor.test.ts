import { CourseProcessor } from '@/lib/audit-processors/course-processor';

describe('CourseProcessor', () => {
  it('should have required static methods', () => {
    expect(typeof CourseProcessor.processCourseLogs).toBe('function');
    expect(typeof CourseProcessor.formatCourseLogs).toBe('function');
    expect(typeof CourseProcessor.getCourseFilters).toBe('function');
    expect(typeof CourseProcessor.getCourseOptions).toBe('function');
  });

  it('should process course creation logs correctly', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'courses',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: null,
        afterState: {
          additionalDetails: {
            subject: 'COSC',
            number: '322',
            title: 'Software Engineering',
            description: 'Introduction to software engineering principles',
            courseCode: 'COSC 322',
            courseId: 'course-123'
          }
        }
      }
    ];

    const processed = CourseProcessor.processCourseLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].subject).toBe('COSC');
    expect(processed[0].number).toBe('322');
    expect(processed[0].title).toBe('Software Engineering');
    expect(processed[0].description).toBe('Introduction to software engineering principles');
    expect(processed[0].courseCode).toBe('COSC 322');
    expect(processed[0].courseId).toBe('course-123');
  });

  it('should process course update logs correctly', () => {
    const mockLogs = [
      {
        id: '2',
        tableName: 'audit_logs',
        action: 'UPDATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'courses',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: {
          id: 'course-123',
          subject: 'COSC',
          number: '322',
          title: 'Software Engineering',
          description: 'Introduction to software engineering principles'
        },
        afterState: {
          additionalDetails: {
            subject: 'COSC',
            number: '322',
            title: 'Advanced Software Engineering',
            description: 'Advanced software engineering principles and practices',
            courseCode: 'COSC 322',
            courseId: 'course-123'
          }
        }
      }
    ];

    const processed = CourseProcessor.processCourseLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].subject).toBe('COSC');
    expect(processed[0].number).toBe('322');
    expect(processed[0].title).toBe('Advanced Software Engineering');
    expect(processed[0].description).toBe('Advanced software engineering principles and practices');
    expect(processed[0].courseCode).toBe('COSC 322');
    expect(processed[0].courseId).toBe('course-123');
  });

  it('should process course deletion logs correctly', () => {
    const mockLogs = [
      {
        id: '3',
        tableName: 'audit_logs',
        action: 'DELETE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'courses',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: {
          id: 'course-123',
          subject: 'COSC',
          number: '322',
          title: 'Software Engineering',
          description: 'Introduction to software engineering principles'
        },
        afterState: null
      }
    ];

    const processed = CourseProcessor.processCourseLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].subject).toBe('COSC');
    expect(processed[0].number).toBe('322');
    expect(processed[0].title).toBe('Software Engineering');
    expect(processed[0].description).toBe('Introduction to software engineering principles');
    expect(processed[0].courseId).toBe('course-123');
  });

  it('should format course logs for display', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'courses',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: null,
        afterState: 'created',
        subject: 'COSC',
        number: '322',
        title: 'Software Engineering',
        description: 'Introduction to software engineering principles',
        courseCode: 'COSC 322',
        courseId: 'course-123'
      }
    ];

    const formatted = CourseProcessor.formatCourseLogs(mockLogs);
    expect(formatted).toHaveLength(1);
    expect(formatted[0].details.Subject).toBe('COSC');
    expect(formatted[0].details.Number).toBe('322');
    expect(formatted[0].details.Title).toBe('Software Engineering');
    expect(formatted[0].details.Description).toBe('Introduction to software engineering principles');
    expect(formatted[0].details['Course Code']).toBe('COSC 322');
    expect(formatted[0].details['Course ID']).toBe('course-123');
  });

  it('should return correct course filters', () => {
    const filters = CourseProcessor.getCourseFilters();
    expect(filters.target).toBe('courses');
  });

  it('should return correct course options', () => {
    const options = CourseProcessor.getCourseOptions();
    expect(options.limit).toBe(50);
    expect(options.orderBy).toBe('desc');
    expect(options.orderByField).toBe('timestamp');
  });
}); 