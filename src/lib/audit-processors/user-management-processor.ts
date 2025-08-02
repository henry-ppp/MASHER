import { ProcessedAuditLog } from '../audit-service';

export interface UserManagementLog extends ProcessedAuditLog {
  userId?: string;
  userEmail?: string;
  userName?: string;
  userFirstName?: string;
  userLastName?: string;
  userRoles?: string[];
  newUserEmail?: string;
  newUsername?: string;
  newUserFirstName?: string;
  newUserLastName?: string;
  assignedRoles?: string[];
  createdBy?: string;
  updatedBy?: string;
  deactivatedBy?: string;
  reactivatedBy?: string;
  deactivationReason?: string;
  reactivationReason?: string;
  error?: string;
  attemptedUserEmail?: string;
  attemptedUsername?: string;
  attemptedRoles?: string[];
}

export class UserManagementProcessor {
  static processUserManagementLogs(logs: ProcessedAuditLog[]): UserManagementLog[] {
    return logs.map(log => this.processUserManagementLog(log));
  }

  static processUserManagementLog(log: ProcessedAuditLog): UserManagementLog {
    const baseLog: UserManagementLog = {
      id: log.id,
      tableName: log.tableName,
      timestamp: log.timestamp,
      actor: log.actor,
      role: log.role,
      action: log.action,
      target: log.target,
      beforeState: log.beforeState,
      afterState: log.afterState,
    };

    // Extract additional details from afterState
    if (log.afterState && typeof log.afterState === 'object') {
      const details = log.afterState;
      
      // Common fields
      if (details.userId) baseLog.userId = details.userId;
      if (details.userEmail) baseLog.userEmail = details.userEmail;
      if (details.userName) baseLog.userName = details.userName;
      if (details.userFirstName) baseLog.userFirstName = details.userFirstName;
      if (details.userLastName) baseLog.userLastName = details.userLastName;
      if (details.userRoles) baseLog.userRoles = details.userRoles;
      
      // User creation specific fields
      if (details.newUserEmail) baseLog.newUserEmail = details.newUserEmail;
      if (details.newUsername) baseLog.newUsername = details.newUsername;
      if (details.newUserFirstName) baseLog.newUserFirstName = details.newUserFirstName;
      if (details.newUserLastName) baseLog.newUserLastName = details.newUserLastName;
      if (details.assignedRoles) baseLog.assignedRoles = details.assignedRoles;
      if (details.createdBy) baseLog.createdBy = details.createdBy;
      
      // User update specific fields
      if (details.beforeState) baseLog.beforeState = details.beforeState;
      if (details.afterState) baseLog.afterState = details.afterState;
      if (details.updatedBy) baseLog.updatedBy = details.updatedBy;
      
      // User deactivation specific fields
      if (details.deactivatedBy) baseLog.deactivatedBy = details.deactivatedBy;
      if (details.deactivationReason) baseLog.deactivationReason = details.deactivationReason;
      
      // User reactivation specific fields
      if (details.reactivatedBy) baseLog.reactivatedBy = details.reactivatedBy;
      if (details.reactivationReason) baseLog.reactivationReason = details.reactivationReason;
      
      // Error fields
      if (details.error) baseLog.error = details.error;
      if (details.attemptedUserEmail) baseLog.attemptedUserEmail = details.attemptedUserEmail;
      if (details.attemptedUsername) baseLog.attemptedUsername = details.attemptedUsername;
      if (details.attemptedRoles) baseLog.attemptedRoles = details.attemptedRoles;
    }

    return baseLog;
  }

  static formatUserManagementLogs(logs: UserManagementLog[]): UserManagementLog[] {
    return logs.map(log => ({
      ...log,
      // Add any additional formatting here if needed
    }));
  }

  static getUserManagementFilters() {
    return {
      target: 'user_management'
    };
  }

  static getUserManagementOptions() {
    return {
      orderBy: 'timestamp',
      orderDirection: 'desc' as const
    };
  }
} 