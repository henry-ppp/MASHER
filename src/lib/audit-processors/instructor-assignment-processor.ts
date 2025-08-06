import { ProcessedAuditLog } from "../audit-service";

export interface InstructorAssignmentAuditLog extends ProcessedAuditLog {
  instructorName?: string;
  instructorUserId?: string;
  instructorEmail?: string;
  courseCode?: string;
  courseNumber?: string;
  courseTitle?: string;
  section?: string;
  termCode?: string;
  termName?: string;
  offeringId?: string;
  assignmentId?: string;
}

export class InstructorAssignmentProcessor {
  /**
   * Process instructor assignment audit logs to extract specific details
   */
  static processInstructorAssignmentLogs(logs: ProcessedAuditLog[]): InstructorAssignmentAuditLog[] {
    return logs.map(log => {
      const instructorLog: InstructorAssignmentAuditLog = { ...log };
      
      if (log.afterState && typeof log.afterState === 'object') {
        const details = log.afterState.additionalDetails || log.afterState;
        
        instructorLog.instructorName = details.instructorName;
        instructorLog.instructorUserId = details.instructorUserId;
        instructorLog.instructorEmail = details.instructorEmail;
        instructorLog.courseCode = details.courseCode;
        instructorLog.courseNumber = details.courseNumber;
        instructorLog.courseTitle = details.courseTitle;
        instructorLog.section = details.section;
        instructorLog.termCode = details.termCode;
        instructorLog.termName = details.termName;
        instructorLog.offeringId = details.offeringId;
        instructorLog.assignmentId = details.assignmentId;
      }
      
      return instructorLog;
    });
  }

  /**
   * Format instructor assignment logs for display
   */
  static formatInstructorAssignmentLogs(logs: InstructorAssignmentAuditLog[]) {
    return logs.map(log => ({
      ...log,
      details: {
        Instructor: log.instructorName || 'Unknown',
        Course: log.courseCode && log.courseNumber ? `${log.courseCode} ${log.courseNumber}` : 'Unknown',
        Section: log.section || 'Unknown',
        Term: log.termCode || 'Unknown',
        'Course Title': log.courseTitle || 'Unknown',
        'Term Name': log.termName || 'Unknown'
      }
    }));
  }

  /**
   * Get filters specific to instructor assignments
   */
  static getInstructorAssignmentFilters() {
    return {
      target: 'Instructor_Assignment'
    };
  }

  /**
   * Get options specific to instructor assignments
   */
  static getInstructorAssignmentOptions() {
    return {
      limit: 50,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 