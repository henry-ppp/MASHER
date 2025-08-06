# Term Audit Log Implementation

## Overview

This document describes the implementation of audit logging for the Term (Academic Session) API endpoints. The implementation follows the existing audit logging patterns in the codebase and provides comprehensive tracking of all term operations.

## Files Modified/Created

### 1. Term Processor (`src/lib/audit-processors/term-processor.ts`)

- **Purpose**: Processes and formats term audit logs for display
- **Features**:
  - Extracts term-specific data from audit logs
  - Formats logs for UI display with relevant fields
  - Provides filtering and pagination options
  - Handles missing or partial data gracefully
  - Extracts academic year and term type from term codes

### 2. Terms API (`src/app/api/admin/terms/route.ts`)

- **Modified**: Added audit logging to PUT and DELETE endpoints
- **GET endpoint**: No audit logging (common read operation)
- **POST endpoint**: No audit logging (bulk creation operation)
- **PUT endpoint**: Uses `withUpdateAuditLog` wrapper for updating terms
- **DELETE endpoint**: Uses `withDeleteAuditLog` wrapper for deleting terms
- **Features**:
  - Tracks all term modification and deletion operations
  - Logs user context and term details
  - Maintains existing error handling and validation
  - Tracks before/after states for updates

### 3. Term Audit API (`src/app/api/audit/terms/route.ts`)

- **Created**: New endpoint for viewing term audit logs
- **Features**:
  - Admin-only access
  - Filtering by date, actor, role, action
  - Pagination support
  - Uses term processor for formatting

### 4. Test File (`src/tests/backend/api/audit/term-processor.test.ts`)

- **Created**: Comprehensive tests for the term processor
- **Coverage**:
  - Log processing functionality
  - Formatting for display
  - Error handling for missing data
  - Filter and option configurations
  - Academic year and term type extraction

## Audit Events Tracked

### 1. UPDATE Operations

- **Event**: `UPDATE` on `Term`
- **Details**: Updating existing academic term/session
- **Logged Data**:
  - Before and after states
  - Changed fields (startDate, endDate)
  - Term code and name (for reference)
  - User context and timestamp

### 2. DELETE Operations

- **Event**: `DELETE` on `Term`
- **Details**: Deleting academic term/session
- **Logged Data**:
  - Before state (full term data)
  - Deletion reason and validation
  - User context

## Data Fields Tracked

### Core Term Fields

- `termId`: Unique identifier for the term
- `termCode`: Term code (e.g., "2024-25-W1")
- `termName`: Term name (e.g., "Winter Term 1, 2024-25 Session")
- `startDate`: Term start date
- `endDate`: Term end date
- `applicationDeadline`: Application deadline (if set)

### Derived Fields

- `academicYear`: Extracted from term code (e.g., "2024-25")
- `termType`: Extracted from term code (e.g., "W1", "W2", "S1", "S2")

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

### Updating a Term (with audit logging)

```typescript
// The API automatically logs the update
const response = await fetch("/api/admin/terms?id=term-123", {
  method: "PUT",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    code: "2024-25-W1",
    name: "Winter Term 1, 2024-25 Session",
    startDate: "2024-09-03T00:00:00Z",
    endDate: "2024-12-20T00:00:00Z",
  }),
});
```

### Deleting a Term (with audit logging)

```typescript
// The API automatically logs the deletion
const response = await fetch("/api/admin/terms?id=term-123", {
  method: "DELETE",
  headers: {
    Authorization: `Bearer ${token}`,
  },
});
```

### Viewing Audit Logs (Admin only)

```typescript
// Fetch term audit logs
const response = await fetch("/api/audit/terms?limit=50&offset=0", {
  headers: {
    Authorization: `Bearer ${adminToken}`,
  },
});

const auditData = await response.json();
// Returns formatted audit logs with pagination info
```

## Testing

### Unit Tests

- Term processor functionality
- Data extraction and formatting
- Error handling scenarios
- Filter and option configurations
- Academic year and term type extraction

### Integration Tests

- API endpoint audit logging
- Database operations with audit tracking
- Error handling and recovery
- Security and authorization

## Future Enhancements

### Potential Improvements

1. **Real-time Notifications**: Alert administrators of term modifications
2. **Advanced Analytics**: Track term modification patterns
3. **Export Functionality**: CSV/PDF export of term audit logs
4. **Retention Policies**: Automated cleanup of old audit logs
5. **Performance Optimization**: Indexing and query optimization

### Monitoring and Alerting

1. **Failed Operations**: Alert on repeated failed attempts
2. **Unusual Patterns**: Detect unusual term modification patterns
3. **System Health**: Monitor audit logging system performance
4. **Data Integrity**: Verify audit log completeness

## Conclusion

The term audit logging implementation provides comprehensive tracking of all term modification and deletion operations while maintaining the existing functionality and security measures. The implementation follows established patterns in the codebase and integrates seamlessly with the existing audit infrastructure.

Key benefits:

- **Compliance**: Meets audit and compliance requirements
- **Security**: Tracks all term modifications and deletions
- **Debugging**: Provides detailed operation history
- **Transparency**: Clear visibility into system operations
- **Scalability**: Designed to handle growing audit data
