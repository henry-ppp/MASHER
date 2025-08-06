import { ProcessedAuditLog } from "../audit-service";

export interface TARequestAuditLog extends ProcessedAuditLog {
  requestId?: string;
  offeringId?: string;
  requestedBy?: string;
  status?: string;
  numberOfTAs?: number;
  totalHours?: number;
  requiredSkills?: string[];
  instructorName?: string;
  courseCode?: string;
  termName?: string;
}

export class TARequestProcessor {
  /**
   * Process TA request audit logs to extract request-specific information
   */
  static processTARequestLogs(logs: ProcessedAuditLog[]): TARequestAuditLog[] {
    return logs.map(log => {
      const taLog: TARequestAuditLog = { ...log };

      // Extract TA request specific data from afterState
      if (log.afterState && typeof log.afterState === 'object') {
        const requestData = log.afterState.additionalDetails || log.afterState;
        
        // Extract basic request info
        if (requestData.id) {
          taLog.requestId = requestData.id;
        }
        
        if (requestData.offeringId) {
          taLog.offeringId = requestData.offeringId;
        }
        
        if (requestData.requestedBy) {
          taLog.requestedBy = requestData.requestedBy;
        }
        
        if (requestData.status) {
          taLog.status = requestData.status;
        }
        
        if (requestData.numberOfTAs) {
          taLog.numberOfTAs = requestData.numberOfTAs;
        }
        
        if (requestData.totalHours) {
          taLog.totalHours = requestData.totalHours;
        }
        
        if (requestData.requiredSkills && Array.isArray(requestData.requiredSkills)) {
          taLog.requiredSkills = requestData.requiredSkills;
        }
        
        if (requestData.instructorName) {
          taLog.instructorName = requestData.instructorName;
        }
        
        if (requestData.courseCode) {
          taLog.courseCode = requestData.courseCode;
        }
        
        if (requestData.termName) {
          taLog.termName = requestData.termName;
        }
      }

      return taLog;
    });
  }

  /**
   * Format TA request audit logs for display
   */
  static formatTARequestLogs(logs: TARequestAuditLog[]) {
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

      // Add TA request specific fields
      if (log.requestId) {
        details.RequestID = log.requestId;
      }
      
      if (log.status) {
        details.Status = log.status;
      }
      
      if (log.numberOfTAs) {
        details.NumberOfTAs = log.numberOfTAs;
      }
      
      if (log.totalHours) {
        details.TotalHours = log.totalHours;
      }
      
      if (log.courseCode) {
        details.Course = log.courseCode;
      }
      
      if (log.termName) {
        details.Term = log.termName;
      }
      
      if (log.instructorName) {
        details.Instructor = log.instructorName;
      }

      return {
        ...log,
        details
      };
    });
  }

  /**
   * Get TA request specific filters
   */
  static getTARequestFilters() {
    return {
      target: 'Ta_Request'
    };
  }

  /**
   * Get TA request specific options
   */
  static getTARequestOptions() {
    return {
      limit: 50,
      offset: 0,
      orderBy: 'desc' as const,
      orderByField: 'timestamp' as const
    };
  }
} 