import { ProcessedAuditLog } from "../audit-service";

export interface CourseOfferingAuditLog extends ProcessedAuditLog {
  courseId?: string;
  termId?: string;
  section?: string;
  seats?: number;
  status?: string;
  startDate?: string;
  endDate?: string;
  syllabusUrl?: string;
  offeringId?: string;
}

export class CourseOfferingProcessor {
  /**
   * Process course offering audit logs to extract specific details
   */
  static processCourseOfferingLogs(logs: ProcessedAuditLog[]): CourseOfferingAuditLog[] {
    return logs.map(log => {
      const offeringLog: CourseOfferingAuditLog = { ...log };
      
      if (log.afterState && typeof log.afterState === 'object') {
        const details = log.afterState.additionalDetails || log.afterState;
        
        offeringLog.courseId = details.courseId;
        offeringLog.termId = details.termId;
        offeringLog.section = details.section;
        offeringLog.seats = details.seats;
        offeringLog.status = details.status;
        offeringLog.startDate = details.startDate;
        offeringLog.endDate = details.endDate;
        offeringLog.syllabusUrl = details.syllabusUrl;
        offeringLog.offeringId = details.offeringId;
      } else if (log.beforeState && typeof log.beforeState === 'object') {
        // For DELETE operations, extract from beforeState
        offeringLog.courseId = log.beforeState.courseId;
        offeringLog.termId = log.beforeState.termId;
        offeringLog.section = log.beforeState.section;
        offeringLog.seats = log.beforeState.seats;
        offeringLog.status = log.beforeState.status;
        offeringLog.startDate = log.beforeState.startDate;
        offeringLog.endDate = log.beforeState.endDate;
        offeringLog.syllabusUrl = log.beforeState.syllabusUrl;
        offeringLog.offeringId = log.beforeState.id;
      }
      
      return offeringLog;
    });
  }

  /**
   * Format course offering logs for display
   */
  static formatCourseOfferingLogs(logs: CourseOfferingAuditLog[]) {
    return logs.map(log => ({
      ...log,
      details: {
        'Course ID': log.courseId || 'Unknown',
        'Term ID': log.termId || 'Unknown',
        Section: log.section || 'Unknown',
        Seats: log.seats || 0,
        Status: log.status || 'Unknown',
        'Start Date': log.startDate || 'Not set',
        'End Date': log.endDate || 'Not set',
        'Syllabus URL': log.syllabusUrl || 'Not provided',
        'Offering ID': log.offeringId || 'Unknown'
      }
    }));
  }

  /**
   * Get filters specific to course offerings
   */
  static getCourseOfferingFilters() {
    return {
      target: 'course_offerings'
    };
  }

  /**
   * Get options specific to course offerings
   */
  static getCourseOfferingOptions() {
    return {
      limit: 50,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 