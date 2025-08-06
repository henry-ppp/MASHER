import { ProcessedAuditLog } from "../audit-service";

export interface TermAuditLog extends ProcessedAuditLog {
  termId?: string;
  termCode?: string;
  termName?: string;
  startDate?: string;
  endDate?: string;
  applicationDeadline?: string;
  academicYear?: string;
  termType?: string;
}

export class TermProcessor {
  /**
   * Process term audit logs to extract term-specific information
   */
  static processTermLogs(logs: ProcessedAuditLog[]): TermAuditLog[] {
    return logs.map(log => {
      const termLog: TermAuditLog = { ...log };

      // Extract term specific data from afterState
      if (log.afterState && typeof log.afterState === 'object') {
        const termData = log.afterState.additionalDetails || log.afterState;
        
        // Extract basic term info
        if (termData.id) {
          termLog.termId = termData.id;
        }
        
        if (termData.code) {
          termLog.termCode = termData.code;
        }
        
        if (termData.name) {
          termLog.termName = termData.name;
        }
        
        if (termData.startDate) {
          termLog.startDate = termData.startDate;
        }
        
        if (termData.endDate) {
          termLog.endDate = termData.endDate;
        }
        
        if (termData.applicationDeadline) {
          termLog.applicationDeadline = termData.applicationDeadline;
        }
        
        // Extract academic year and term type from code
        if (termData.code) {
          const codeParts = termData.code.split('-');
          if (codeParts.length >= 3) {
            termLog.academicYear = `${codeParts[0]}-${codeParts[1]}`;
            termLog.termType = codeParts[2]; // W1, W2, S1, S2
          }
        }
      }

      return termLog;
    });
  }

  /**
   * Format term audit logs for display
   */
  static formatTermLogs(logs: TermAuditLog[]) {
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

      // Add term specific fields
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
      
      if (log.startDate) {
        details.StartDate = log.startDate;
      }
      
      if (log.endDate) {
        details.EndDate = log.endDate;
      }
      
      if (log.applicationDeadline) {
        details.ApplicationDeadline = log.applicationDeadline;
      }

      return {
        ...log,
        details
      };
    });
  }

  /**
   * Get term specific filters
   */
  static getTermFilters() {
    return {
      target: 'Term'
    };
  }

  /**
   * Get term specific options
   */
  static getTermOptions() {
    return {
      limit: 50,
      offset: 0,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 