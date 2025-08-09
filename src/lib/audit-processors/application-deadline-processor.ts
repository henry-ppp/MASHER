import { ProcessedAuditLog } from "../audit-service";

export interface ApplicationDeadlineAuditLog extends ProcessedAuditLog {
  termId?: string;
  termCode?: string;
  termName?: string;
  applicationDeadline?: string;
  previousDeadline?: string;
  academicYear?: string;
  termType?: string;
  deadlineStatus?: string;
}

export class ApplicationDeadlineProcessor {
  /**
   * Process application deadline audit logs to extract deadline-specific information
   */
  static processApplicationDeadlineLogs(logs: ProcessedAuditLog[]): ApplicationDeadlineAuditLog[] {
    return logs.map(log => {
      const deadlineLog: ApplicationDeadlineAuditLog = { ...log };

      // Extract deadline specific data from afterState
      if (log.afterState && typeof log.afterState === 'object') {
        const deadlineData = log.afterState.additionalDetails || log.afterState;
        
        // Extract basic deadline info
        if (deadlineData.termId) {
          deadlineLog.termId = deadlineData.termId;
        }
        
        if (deadlineData.applicationDeadline) {
          deadlineLog.applicationDeadline = deadlineData.applicationDeadline;
        }
        
        // Extract from beforeState for comparison
        if (log.beforeState && typeof log.beforeState === 'object') {
          if (log.beforeState.applicationDeadline) {
            deadlineLog.previousDeadline = log.beforeState.applicationDeadline;
          }
          
          if (log.beforeState.code) {
            deadlineLog.termCode = log.beforeState.code;
          }
          
          if (log.beforeState.name) {
            deadlineLog.termName = log.beforeState.name;
          }
        }
        
        // Extract from afterState for current values - this is the key part
        if (deadlineData.afterState && typeof deadlineData.afterState === 'object') {
          if (deadlineData.afterState.code) {
            deadlineLog.termCode = deadlineData.afterState.code;
          }
          
          if (deadlineData.afterState.name) {
            deadlineLog.termName = deadlineData.afterState.name;
          }
          
          // This is where the applicationDeadline should be extracted from
          if (deadlineData.afterState.applicationDeadline !== undefined) {
            deadlineLog.applicationDeadline = deadlineData.afterState.applicationDeadline;
          }
        }
        
        // Also check if applicationDeadline is directly in afterState
        if (log.afterState.applicationDeadline !== undefined) {
          deadlineLog.applicationDeadline = log.afterState.applicationDeadline;
        }
        
        // Check if applicationDeadline is in afterState.afterState (for test data structure)
        if (log.afterState.afterState && typeof log.afterState.afterState === 'object') {
          if (log.afterState.afterState.applicationDeadline !== undefined) {
            deadlineLog.applicationDeadline = log.afterState.afterState.applicationDeadline;
          }
        }
      }
      
      // Extract academic year and term type from code
      if (deadlineLog.termCode) {
        const codeParts = deadlineLog.termCode.split('-');
        if (codeParts.length >= 3) {
          deadlineLog.academicYear = `${codeParts[0]}-${codeParts[1]}`;
          deadlineLog.termType = codeParts[2]; // W1, W2, S1, S2
        }
      }
      
      // Calculate deadline status - moved outside the afterState block
      if (deadlineLog.applicationDeadline) {
        const now = new Date();
        const deadlineDate = new Date(deadlineLog.applicationDeadline);
        const diffTime = deadlineDate.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (diffDays < 0) {
          deadlineLog.deadlineStatus = 'passed';
        } else if (diffDays <= 7) {
          deadlineLog.deadlineStatus = 'urgent';
        } else if (diffDays <= 30) {
          deadlineLog.deadlineStatus = 'approaching';
        } else {
          deadlineLog.deadlineStatus = 'active';
        }
      } else {
        deadlineLog.deadlineStatus = 'none';
      }

      return deadlineLog;
    });
  }

  /**
   * Format application deadline audit logs for display
   */
  static formatApplicationDeadlineLogs(logs: ApplicationDeadlineAuditLog[]) {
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

      // Add application deadline specific fields
      if (log.termId) {
        details.TermID = log.termId;
      }
      
      if (log.termCode) {
        details.TermCode = log.termCode;
      }
      
      if (log.termName) {
        details.TermName = log.termName;
      }
      
      if (log.academicYear) {
        details.AcademicYear = log.academicYear;
      }
      
      if (log.termType) {
        details.TermType = log.termType;
      }
      
      if (log.applicationDeadline) {
        details.ApplicationDeadline = log.applicationDeadline;
      }
      
      if (log.previousDeadline) {
        details.PreviousDeadline = log.previousDeadline;
      }
      
      if (log.deadlineStatus) {
        details.DeadlineStatus = log.deadlineStatus;
      }

      return {
        ...log,
        details
      };
    });
  }

  /**
   * Get application deadline specific filters
   */
  static getApplicationDeadlineFilters() {
    return {
      target: 'Application_Deadline'
    };
  }

  /**
   * Get application deadline specific options
   */
  static getApplicationDeadlineOptions() {
    return {
      limit: 50,
      offset: 0,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 