import { UserManagementProcessor } from '@/lib/audit-processors/user-management-processor';
import { ProcessedAuditLog } from '../../../../lib/audit-service';

describe('UserManagementProcessor', () => {
  const mockUserManagementLog: ProcessedAuditLog = {
    id: '123',
    tableName: 'audit_logs',
    timestamp: '2025-01-01T00:00:00Z',
    actor: 'admin@ubc.ca',
    role: 'admin',
    action: 'USER_CREATED',
    target: 'user_management',
    beforeState: null,
    afterState: {
      newUserEmail: 'newuser@ubc.ca',
      newUsername: 'newuser',
      newUserFirstName: 'New',
      newUserLastName: 'User',
      assignedRoles: ['student'],
      createdBy: 'admin@ubc.ca'
    }
  };

  it('should process user creation logs correctly', () => {
    const result = UserManagementProcessor.processUserManagementLog(mockUserManagementLog);
    
    expect(result.id).toBe('123'); // Use the string id from ProcessedAuditLog
    expect(result.action).toBe('USER_CREATED');
    expect(result.newUserEmail).toBe('newuser@ubc.ca');
    expect(result.newUsername).toBe('newuser');
    expect(result.newUserFirstName).toBe('New');
    expect(result.newUserLastName).toBe('User');
    expect(result.assignedRoles).toEqual(['student']);
    expect(result.createdBy).toBe('admin@ubc.ca');
  });

  it('should process user update logs correctly', () => {
    const updateLog: ProcessedAuditLog = {
      ...mockUserManagementLog,
      action: 'USER_UPDATED',
      afterState: {
        userId: 'user-456',
        userEmail: 'user@ubc.ca',
        beforeState: {
          email: 'old@ubc.ca',
          username: 'olduser',
          firstName: 'Old',
          lastName: 'User',
          roles: ['student']
        },
        afterState: {
          email: 'new@ubc.ca',
          username: 'newuser',
          firstName: 'New',
          lastName: 'User',
          roles: ['student', 'ta']
        },
        updatedBy: 'admin@ubc.ca'
      }
    };

    const result = UserManagementProcessor.processUserManagementLog(updateLog);
    
    expect(result.action).toBe('USER_UPDATED');
    expect(result.userId).toBe('user-456');
    expect(result.userEmail).toBe('user@ubc.ca');
    expect(result.beforeState).toEqual({
      email: 'old@ubc.ca',
      username: 'olduser',
      firstName: 'Old',
      lastName: 'User',
      roles: ['student']
    });
    expect(result.afterState).toEqual({
      email: 'new@ubc.ca',
      username: 'newuser',
      firstName: 'New',
      lastName: 'User',
      roles: ['student', 'ta']
    });
    expect(result.updatedBy).toBe('admin@ubc.ca');
  });

  it('should process user deactivation logs correctly', () => {
    const deactivationLog: ProcessedAuditLog = {
      ...mockUserManagementLog,
      action: 'USER_DEACTIVATED',
      afterState: {
        userId: 'user-789',
        userEmail: 'deactivated@ubc.ca',
        userName: 'deactivated',
        userFirstName: 'Deactivated',
        userLastName: 'User',
        userRoles: ['student'],
        deactivatedBy: 'admin@ubc.ca',
        deactivationReason: 'admin_action'
      }
    };

    const result = UserManagementProcessor.processUserManagementLog(deactivationLog);
    
    expect(result.action).toBe('USER_DEACTIVATED');
    expect(result.userId).toBe('user-789');
    expect(result.userEmail).toBe('deactivated@ubc.ca');
    expect(result.userName).toBe('deactivated');
    expect(result.userFirstName).toBe('Deactivated');
    expect(result.userLastName).toBe('User');
    expect(result.userRoles).toEqual(['student']);
    expect(result.deactivatedBy).toBe('admin@ubc.ca');
    expect(result.deactivationReason).toBe('admin_action');
  });

  it('should process user reactivation logs correctly', () => {
    const reactivationLog: ProcessedAuditLog = {
      ...mockUserManagementLog,
      action: 'USER_REACTIVATED',
      afterState: {
        userId: 'user-101',
        userEmail: 'reactivated@ubc.ca',
        userName: 'reactivated',
        userFirstName: 'Reactivated',
        userLastName: 'User',
        userRoles: ['student'],
        reactivatedBy: 'admin@ubc.ca',
        reactivationReason: 'admin_action'
      }
    };

    const result = UserManagementProcessor.processUserManagementLog(reactivationLog);
    
    expect(result.action).toBe('USER_REACTIVATED');
    expect(result.userId).toBe('user-101');
    expect(result.userEmail).toBe('reactivated@ubc.ca');
    expect(result.userName).toBe('reactivated');
    expect(result.userFirstName).toBe('Reactivated');
    expect(result.userLastName).toBe('User');
    expect(result.userRoles).toEqual(['student']);
    expect(result.reactivatedBy).toBe('admin@ubc.ca');
    expect(result.reactivationReason).toBe('admin_action');
  });

  it('should process user creation failure logs correctly', () => {
    const failureLog: ProcessedAuditLog = {
      ...mockUserManagementLog,
      action: 'USER_CREATION_FAILED',
      afterState: {
        error: 'Email already exists',
        attemptedUserEmail: 'existing@ubc.ca',
        attemptedUsername: 'existing',
        attemptedRoles: ['student']
      }
    };

    const result = UserManagementProcessor.processUserManagementLog(failureLog);
    
    expect(result.action).toBe('USER_CREATION_FAILED');
    expect(result.error).toBe('Email already exists');
    expect(result.attemptedUserEmail).toBe('existing@ubc.ca');
    expect(result.attemptedUsername).toBe('existing');
    expect(result.attemptedRoles).toEqual(['student']);
  });

  it('should return correct filters and options', () => {
    const filters = UserManagementProcessor.getUserManagementFilters();
    const options = UserManagementProcessor.getUserManagementOptions();

    expect(filters).toEqual({ target: 'user_management' });
    expect(options).toEqual({
      orderBy: 'timestamp',
      orderDirection: 'desc'
    });
  });
}); 