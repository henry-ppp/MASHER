import { ProcessedAuditLog } from "../audit-service";

export interface TAApplicationAuditLog extends ProcessedAuditLog {
  applicantName?: string;
  preferredTerms?: string[];
  studentNumber?: string;
  applicationId?: string;
  termId?: string;
  programLevel?: string;
  major?: string;
  gpa?: string;
  percentage?: string;
  department?: string;
  status?: string;
}

export class TAApplicationProcessor {
  /**
   * Process TA application audit logs to extract application-specific information
   */
  static processTAApplicationLogs(logs: ProcessedAuditLog[]): TAApplicationAuditLog[] {
    return logs.map(log => {
      const taLog: TAApplicationAuditLog = { ...log };

      // Extract TA application specific data from afterState
      if (log.afterState && typeof log.afterState === 'object') {
        const appData = log.afterState.additionalDetails || log.afterState;
        
        // Extract basic application info
        if (appData.applicantName) {
          taLog.applicantName = appData.applicantName;
        }
        
        if (appData.preferredTerms && Array.isArray(appData.preferredTerms)) {
          taLog.preferredTerms = appData.preferredTerms;
        }
        
        if (appData.studentNumber) {
          taLog.studentNumber = appData.studentNumber;
        }
        
        if (appData.applicationId) {
          taLog.applicationId = appData.applicationId;
        }
        
        if (appData.termId) {
          taLog.termId = appData.termId;
        }
        
        if (appData.programLevel) {
          taLog.programLevel = appData.programLevel;
        }
        
        if (appData.major) {
          taLog.major = appData.major;
        }
        
        if (appData.gpa) {
          taLog.gpa = appData.gpa;
        }
        
        if (appData.percentage) {
          taLog.percentage = appData.percentage;
        }
        
        if (appData.department) {
          taLog.department = appData.department;
        }
        
        if (appData.status) {
          taLog.status = appData.status;
        }
      }

      return taLog;
    });
  }

  /**
   * Format TA application audit logs for display
   */
  static formatTAApplicationLogs(logs: TAApplicationAuditLog[]) {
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

      // Add TA application specific fields
      if (log.applicantName) {
        details.Applicant = log.applicantName;
      }
      
      if (log.preferredTerms && Array.isArray(log.preferredTerms) && log.preferredTerms.length > 0) {
        details.Term = log.preferredTerms[0];
      }
      
      if (log.studentNumber) {
        details.StudentNumber = log.studentNumber;
      }

      return {
        ...log,
        details
      };
    });
  }

  /**
   * Get TA application specific filters
   */
  static getTAApplicationFilters() {
    return {
      target: 'Ta_Application'
    };
  }

  /**
   * Get TA application specific options
   */
  static getTAApplicationOptions() {
    return {
      limit: 50,
      offset: 0,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 