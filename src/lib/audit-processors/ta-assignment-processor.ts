import { ProcessedAuditLog } from "../audit-service";

export interface TAAssignmentAuditLog extends ProcessedAuditLog {
  taName?: string;
  taUserId?: string;
  courseCode?: string;
  courseNumber?: string;
  courseTitle?: string;
  section?: string;
  instructorName?: string;
  instructorId?: string;
  termCode?: string;
  termName?: string;
  offeringId?: string;
  allocationId?: string;
  dutyName?: string;
  assignedHours?: number;
  status?: string;
}

export class TAAssignmentProcessor {
  /**
   * Process TA assignment audit logs to extract assignment-specific information
   */
  static processTAAssignmentLogs(logs: ProcessedAuditLog[]): TAAssignmentAuditLog[] {
    return logs.map(log => {
      const assignmentLog: TAAssignmentAuditLog = { ...log };

      // Extract TA assignment specific data from afterState
      if (log.afterState && typeof log.afterState === 'object') {
        const assignmentData = log.afterState.additionalDetails || log.afterState;
        
        // Extract TA information
        if (assignmentData.taName) {
          assignmentLog.taName = assignmentData.taName;
        }
        
        if (assignmentData.taUserId) {
          assignmentLog.taUserId = assignmentData.taUserId;
        }
        
        // Extract course information
        assignmentLog.courseCode = assignmentData.courseCode;
        assignmentLog.courseNumber = assignmentData.courseNumber;
        assignmentLog.courseTitle = assignmentData.courseTitle;
        assignmentLog.section = assignmentData.section;
        
        // Extract instructor information
        assignmentLog.instructorName = assignmentData.instructorName;
        assignmentLog.instructorId = assignmentData.instructorId;
        
        // Extract term information
        assignmentLog.termCode = assignmentData.termCode;
        assignmentLog.termName = assignmentData.termName;
        
        // Extract assignment details
        assignmentLog.offeringId = assignmentData.offeringId;
        
        if (assignmentData.allocationId) {
          assignmentLog.allocationId = assignmentData.allocationId;
        }
        
        if (assignmentData.dutyName) {
          assignmentLog.dutyName = assignmentData.dutyName;
        }
        
        if (assignmentData.assignedHours) {
          assignmentLog.assignedHours = assignmentData.assignedHours;
        }
        
        if (assignmentData.status) {
          assignmentLog.status = assignmentData.status;
        }
      }

      return assignmentLog;
    });
  }

  /**
   * Format TA assignment audit logs for display
   */
  static formatTAAssignmentLogs(logs: TAAssignmentAuditLog[]) {
    return logs.map(log => {
      const details: any = {
        beforeState: log.beforeState,
        afterState: log.afterState,
        action: log.action,
        actor: log.actor,
        role: log.role,
        target: log.target,
        timestamp: log.timestamp
      };

      // Add TA assignment specific fields
      if (log.taName) {
        details.TA = log.taName;
      }
      
      if (log.courseCode && log.courseNumber) {
        details.Course = `${log.courseCode} ${log.courseNumber}`;
      }
      
      if (log.section) {
        details.Section = log.section;
      }
      
      if (log.instructorName) {
        details.Instructor = log.instructorName;
      }
      
      if (log.termCode) {
        details.Term = log.termCode;
      }
      
      if (log.dutyName) {
        details.Duty = log.dutyName;
      }
      
      if (log.assignedHours) {
        details.Hours = `${log.assignedHours}h/week`;
      }

      return {
        ...log,
        details
      };
    });
  }

  /**
   * Get TA assignment specific filters
   */
  static getTAAssignmentFilters() {
    return {
      target: 'Ta_Assignment'
    };
  }

  /**
   * Get TA assignment specific options
   */
  static getTAAssignmentOptions() {
    return {
      limit: 50,
      offset: 0,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 