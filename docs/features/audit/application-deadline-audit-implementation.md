# Application Deadline Audit Log Implementation

## Overview

This document describes the implementation of audit logging for the Application Deadline API endpoints. The implementation follows the existing audit logging patterns in the codebase and provides comprehensive tracking of all application deadline operations.

## Files Modified/Created

### 1. Application Deadline Processor (`src/lib/audit-processors/application-deadline-processor.ts`)

- **Purpose**: Processes and formats application deadline audit logs for display
- **Features**:
  - Extracts deadline-specific data from audit logs
  - Formats logs for UI display with relevant fields
  - Provides filtering and pagination options
  - Handles missing or partial data gracefully
  - Extracts academic year and term type from term codes
  - Calculates deadline status (active, urgent, approaching, passed, none)

### 2. Application Deadline API (`src/app/api/admin/terms/[id]/deadline/route.ts`)

- **Modified**: Added audit logging to PUT and DELETE endpoints
- **PUT endpoint**: Uses `withUpdateAuditLog` wrapper for setting/editing deadlines
- **DELETE endpoint**: Uses `withDeleteAuditLog` wrapper for removing deadlines
- **Features**:
  - Tracks all deadline modification and removal operations
  - Logs user context and deadline details
  - Maintains existing error handling and validation
  - Tracks before/after states for updates

### 3. Application Deadline Audit API (`src/app/api/audit/application-deadlines/route.ts`)

- **Created**: New endpoint for viewing application deadline audit logs
- **Features**:
  - Admin-only access
  - Filtering by date, actor, role, action
  - Pagination support
  - Uses application deadline processor for formatting

### 4. Test File (`src/tests/backend/api/audit/application-deadline-processor.test.ts`)

- **Created**: Comprehensive tests for the application deadline processor
- **Coverage**:
  - Log processing functionality
  - Formatting for display
  - Error handling for missing data
  - Filter and option configurations
  - Academic year and term type extraction
  - Deadline status calculation

## Audit Events Tracked

### 1. UPDATE Operations

- **Event**: `UPDATE` on `Application_Deadline`
- **Details**: Setting or editing application deadlines for terms
- **Logged Data**:
  - Before and after states
  - Changed deadline values
  - Term information (code, name, academic year)
  - User context and timestamp

### 2. DELETE Operations

- **Event**: `DELETE` on `Application_Deadline`
- **Details**: Removing application deadlines from terms
- **Logged Data**:
  - Before state (previous deadline value)
  - Term information
  - User context

## Data Fields Tracked

### Core Application Deadline Fields

- `termId`: Unique identifier for the term
- `termCode`: Term code (e.g., "2024-25-W1")
- `termName`: Term name (e.g., "Winter Term 1, 2024-25 Session")
- `applicationDeadline`: Current application deadline
- `previousDeadline`: Previous deadline value (for updates)

### Derived Fields

- `academicYear`: Extracted from term code (e.g., "2024-25")
- `termType`: Extracted from term code (e.g., "W1", "W2", "S1", "S2")
- `deadlineStatus`: Calculated status (active, urgent, approaching, passed, none)

### Additional Context Fields

- `timestamp`: When the operation occurred
- `actor`: User performing the operation
- `role`: User's role in the system

## Security and Access Control

### Authentication

- All audit operations require valid JWT tokens
- User context is extracted from token payload
- Failed authentication attempts are logged

### Authorization

- UPDATE/DELETE operations: Admin, TA Scheduler, or Super Admin role required
- Audit log viewing: Admin role required

### Data Protection

- Sensitive data is sanitized before logging
- User passwords and tokens are redacted
- Audit logs are stored securely in the database

## Integration with Existing Systems

### Audit Service Integration

- Uses existing `AuditService` for log storage and retrieval
- Follows established filtering and pagination patterns
- Compatible with existing audit log viewing interfaces

### Database Integration

- Uses existing `auditLogs` table schema
- Maintains referential integrity with term data
- Supports data retention policies

### Error Handling

- Graceful degradation if audit logging fails
- Main operations continue even if audit logging is unavailable
- Comprehensive error logging for debugging

## Usage Examples

### Setting/Editing a Deadline (with audit logging)

```typescript
// The API automatically logs the deadline update
const response = await fetch("/api/admin/terms/term-123/deadline", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    applicationDeadline: "2024-09-01T23:59:00Z",
  }),
});
```

### Removing a Deadline (with audit logging)

```typescript
// The API automatically logs the deadline removal
const response = await fetch("/api/admin/terms/term-123/deadline", {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

### Viewing Audit Logs (Admin only)

```typescript
// Fetch application deadline audit logs
const response = await fetch(
  "/api/audit/application-deadlines?limit=50&offset=0",
  {
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  }
);

const auditData = await response.json();
// Returns formatted audit logs with pagination info
```

## Testing

### Unit Tests

- Application deadline processor functionality
- Data extraction and formatting
- Error handling scenarios
- Filter and option configurations
- Academic year and term type extraction
- Deadline status calculation

### Integration Tests

- API endpoint audit logging
- Database operations with audit tracking
- Error handling and recovery
- Security and authorization

## Future Enhancements

### Potential Improvements

1. **Real-time Notifications**: Alert administrators of deadline modifications
2. **Advanced Analytics**: Track deadline modification patterns
3. **Export Functionality**: CSV/PDF export of deadline audit logs
4. **Retention Policies**: Automated cleanup of old audit logs
5. **Performance Optimization**: Indexing and query optimization

### Monitoring and Alerting

1. **Failed Operations**: Alert on repeated failed attempts
2. **Unusual Patterns**: Detect unusual deadline modification patterns
3. **System Health**: Monitor audit logging system performance
4. **Data Integrity**: Verify audit log completeness

## Conclusion

The application deadline audit logging implementation provides comprehensive tracking of all deadline modification and removal operations while maintaining the existing functionality and security measures. The implementation follows established patterns in the codebase and integrates seamlessly with the existing audit infrastructure.

Key benefits:

- **Compliance**: Meets audit and compliance requirements
- **Security**: Tracks all deadline modifications and removals
- **Debugging**: Provides detailed operation history
- **Transparency**: Clear visibility into system operations
- **Scalability**: Designed to handle growing audit data
