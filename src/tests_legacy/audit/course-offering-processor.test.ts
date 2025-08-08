import { CourseOfferingProcessor } from '@/lib/audit-processors/course-offering-processor';

describe('CourseOfferingProcessor', () => {
  it('should have required static methods', () => {
    expect(typeof CourseOfferingProcessor.processCourseOfferingLogs).toBe('function');
    expect(typeof CourseOfferingProcessor.formatCourseOfferingLogs).toBe('function');
    expect(typeof CourseOfferingProcessor.getCourseOfferingFilters).toBe('function');
    expect(typeof CourseOfferingProcessor.getCourseOfferingOptions).toBe('function');
  });

  it('should process course offering creation logs correctly', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'course_offerings',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: null,
        afterState: {
          additionalDetails: {
            courseId: 'course-123',
            termId: 'term-456',
            section: '001',
            seats: 50,
            status: 'active',
            startDate: '2025-01-06T00:00:00.000Z',
            endDate: '2025-04-15T00:00:00.000Z',
            syllabusUrl: 'https://example.com/syllabus.pdf',
            offeringId: 'offering-789'
          }
        }
      }
    ];

    const processed = CourseOfferingProcessor.processCourseOfferingLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].courseId).toBe('course-123');
    expect(processed[0].termId).toBe('term-456');
    expect(processed[0].section).toBe('001');
    expect(processed[0].seats).toBe(50);
    expect(processed[0].status).toBe('active');
    expect(processed[0].startDate).toBe('2025-01-06T00:00:00.000Z');
    expect(processed[0].endDate).toBe('2025-04-15T00:00:00.000Z');
    expect(processed[0].syllabusUrl).toBe('https://example.com/syllabus.pdf');
    expect(processed[0].offeringId).toBe('offering-789');
  });

  it('should process course offering update logs correctly', () => {
    const mockLogs = [
      {
        id: '2',
        tableName: 'audit_logs',
        action: 'UPDATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'course_offerings',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: {
          id: 'offering-789',
          courseId: 'course-123',
          termId: 'term-456',
          section: '001',
          seats: 50,
          status: 'active'
        },
        afterState: {
          additionalDetails: {
            courseId: 'course-123',
            termId: 'term-456',
            section: '001',
            seats: 75,
            status: 'active',
            startDate: '2025-01-06T00:00:00.000Z',
            endDate: '2025-04-15T00:00:00.000Z',
            syllabusUrl: 'https://example.com/syllabus.pdf',
            offeringId: 'offering-789'
          }
        }
      }
    ];

    const processed = CourseOfferingProcessor.processCourseOfferingLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].courseId).toBe('course-123');
    expect(processed[0].termId).toBe('term-456');
    expect(processed[0].section).toBe('001');
    expect(processed[0].seats).toBe(75);
    expect(processed[0].status).toBe('active');
    expect(processed[0].offeringId).toBe('offering-789');
  });

  it('should process course offering deletion logs correctly', () => {
    const mockLogs = [
      {
        id: '3',
        tableName: 'audit_logs',
        action: 'DELETE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'course_offerings',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: {
          id: 'offering-789',
          courseId: 'course-123',
          termId: 'term-456',
          section: '001',
          seats: 50,
          status: 'active',
          startDate: '2025-01-06T00:00:00.000Z',
          endDate: '2025-04-15T00:00:00.000Z',
          syllabusUrl: 'https://example.com/syllabus.pdf'
        },
        afterState: null
      }
    ];

    const processed = CourseOfferingProcessor.processCourseOfferingLogs(mockLogs);
    expect(processed).toHaveLength(1);
    expect(processed[0].courseId).toBe('course-123');
    expect(processed[0].termId).toBe('term-456');
    expect(processed[0].section).toBe('001');
    expect(processed[0].seats).toBe(50);
    expect(processed[0].status).toBe('active');
    expect(processed[0].offeringId).toBe('offering-789');
  });

  it('should format course offering logs for display', () => {
    const mockLogs = [
      {
        id: '1',
        tableName: 'audit_logs',
        action: 'CREATE',
        actor: 'admin@ubc.ca',
        role: 'admin',
        target: 'course_offerings',
        timestamp: '2025-01-01T00:00:00.000Z',
        beforeState: null,
        afterState: 'created',
        courseId: 'course-123',
        termId: 'term-456',
        section: '001',
        seats: 50,
        status: 'active',
        startDate: '2025-01-06T00:00:00.000Z',
        endDate: '2025-04-15T00:00:00.000Z',
        syllabusUrl: 'https://example.com/syllabus.pdf',
        offeringId: 'offering-789'
      }
    ];

    const formatted = CourseOfferingProcessor.formatCourseOfferingLogs(mockLogs);
    expect(formatted).toHaveLength(1);
    expect(formatted[0].details['Course ID']).toBe('course-123');
    expect(formatted[0].details['Term ID']).toBe('term-456');
    expect(formatted[0].details.Section).toBe('001');
    expect(formatted[0].details.Seats).toBe(50);
    expect(formatted[0].details.Status).toBe('active');
    expect(formatted[0].details['Start Date']).toBe('2025-01-06T00:00:00.000Z');
    expect(formatted[0].details['End Date']).toBe('2025-04-15T00:00:00.000Z');
    expect(formatted[0].details['Syllabus URL']).toBe('https://example.com/syllabus.pdf');
    expect(formatted[0].details['Offering ID']).toBe('offering-789');
  });

  it('should return correct course offering filters', () => {
    const filters = CourseOfferingProcessor.getCourseOfferingFilters();
    expect(filters.target).toBe('course_offerings');
  });

  it('should return correct course offering options', () => {
    const options = CourseOfferingProcessor.getCourseOfferingOptions();
    expect(options.limit).toBe(50);
    expect(options.orderBy).toBe('desc');
    expect(options.orderByField).toBe('timestamp');
  });
}); 