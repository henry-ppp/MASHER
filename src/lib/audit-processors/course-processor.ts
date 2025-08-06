import { ProcessedAuditLog } from "../audit-service";

export interface CourseAuditLog extends ProcessedAuditLog {
  subject?: string;
  number?: string;
  title?: string;
  description?: string;
  courseCode?: string;
  courseId?: string;
}

export class CourseProcessor {
  /**
   * Process course audit logs to extract specific details
   */
  static processCourseLogs(logs: ProcessedAuditLog[]): CourseAuditLog[] {
    return logs.map(log => {
      const courseLog: CourseAuditLog = { ...log };
      
      if (log.afterState && typeof log.afterState === 'object') {
        const details = log.afterState.additionalDetails || log.afterState;
        
        courseLog.subject = details.subject;
        courseLog.number = details.number;
        courseLog.title = details.title;
        courseLog.description = details.description;
        courseLog.courseCode = details.courseCode;
        courseLog.courseId = details.courseId;
      } else if (log.beforeState && typeof log.beforeState === 'object') {
        // For DELETE operations, extract from beforeState
        courseLog.subject = log.beforeState.subject;
        courseLog.number = log.beforeState.number;
        courseLog.title = log.beforeState.title;
        courseLog.description = log.beforeState.description;
        courseLog.courseId = log.beforeState.id;
        courseLog.courseCode = log.beforeState.subject && log.beforeState.number 
          ? `${log.beforeState.subject} ${log.beforeState.number}` 
          : undefined;
      }
      
      return courseLog;
    });
  }

  /**
   * Format course logs for display
   */
  static formatCourseLogs(logs: CourseAuditLog[]) {
    return logs.map(log => ({
      ...log,
      details: {
        Subject: log.subject || 'Unknown',
        Number: log.number || 'Unknown',
        Title: log.title || 'Unknown',
        Description: log.description || 'No description',
        'Course Code': log.courseCode || 'Unknown',
        'Course ID': log.courseId || 'Unknown'
      }
    }));
  }

  /**
   * Get filters specific to courses
   */
  static getCourseFilters() {
    return {
      target: 'courses'
    };
  }

  /**
   * Get options specific to courses
   */
  static getCourseOptions() {
    return {
      limit: 50,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 