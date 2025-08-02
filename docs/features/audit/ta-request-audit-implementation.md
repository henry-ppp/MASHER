# TA Request Audit Log Implementation

## Overview

This document describes the implementation of audit logging for the TA Request API endpoints. The implementation follows the existing audit logging patterns in the codebase and provides comprehensive tracking of all TA request operations.

## Files Modified/Created

### 1. TA Request Processor (`src/lib/audit-processors/ta-request-processor.ts`)

- **Purpose**: Processes and formats TA request audit logs for display
- **Features**:
  - Extracts TA request-specific data from audit logs
  - Formats logs for UI display with relevant fields
  - Provides filtering and pagination options
  - Handles missing or partial data gracefully

### 2. TA Requests API (`src/app/api/instructor/ta-requests/route.ts`)

- **Modified**: Added audit logging to GET and POST endpoints
- **GET endpoint**: Uses `withReadAuditLog` wrapper for fetching instructor's TA requests
- **POST endpoint**: Uses `withCreateAuditLog` wrapper for creating new TA requests
- **Features**:
  - Tracks all request creation operations
  - Logs user context and request details
  - Maintains existing error handling and validation

### 3. Individual TA Request API (`src/app/api/instructor/ta-requests/[id]/route.ts`)

- **Modified**: Added audit logging to PATCH and DELETE endpoints
- **PATCH endpoint**: Uses `withUpdateAuditLog` wrapper for updating TA requests
- **DELETE endpoint**: Uses `withDeleteAuditLog` wrapper for soft-deleting TA requests
- **Features**:
  - Tracks before/after states for updates
  - Logs status transitions and data changes
  - Maintains existing business logic validation

### 4. TA Request Audit API (`src/app/api/audit/ta-requests/route.ts`)

- **Created**: New endpoint for viewing TA request audit logs
- **Features**:
  - Admin-only access
  - Filtering by date, actor, role, action
  - Pagination support
  - Uses TA request processor for formatting

### 5. Test File (`src/tests/backend/api/audit/ta-request-processor.test.ts`)

- **Created**: Comprehensive tests for the TA request processor
- **Coverage**:
  - Log processing functionality
  - Formatting for display
  - Error handling for missing data
  - Filter and option configurations

## Audit Events Tracked

### 1. READ Operations

- **Event**: `READ` on `Ta_Request`
- **Details**: Instructor fetching their TA requests
- **Logged Data**: User context, action type, target

### 2. CREATE Operations

- **Event**: `CREATE` on `Ta_Request`
- **Details**: Creating new TA request
- **Logged Data**:
  - Request details (offeringId, numberOfTAs, totalHours, requiredSkills)
  - Additional requirements and preferences
  - User context and timestamp

### 3. UPDATE Operations

- **Event**: `UPDATE` on `Ta_Request`
- **Details**: Updating existing TA request
- **Logged Data**:
  - Before and after states
  - Changed fields (status, numberOfTAs, totalHours, requiredSkills)
  - Status transition validation

### 4. DELETE Operations

- **Event**: `DELETE` on `Ta_Request`
- **Details**: Soft-deleting TA request
- **Logged Data**:
  - Before state (full request data)
  - Deletion reason and validation
  - User context

## Data Fields Tracked

### Core TA Request Fields

- `requestId`: Unique identifier for the request
- `offeringId`: Associated course offering
- `requestedBy`: Instructor who made the request
- `status`: Current status (draft, submitted, partially_filled, filled, cancelled)
- `numberOfTAs`: Number of TAs requested
- `totalHours`: Total hours requested
- `requiredSkills`: Array of required skills

### Additional Context Fields

- `instructorName`: Name of the requesting instructor
- `courseCode`: Course code for the offering
- `termName`: Term name for the offering
- `timestamp`: When the operation occurred
- `actor`: User performing the operation
- `role`: User's role in the system

## Security and Access Control

### Authentication

- All audit operations require valid JWT tokens
- User context is extracted from token payload
- Failed authentication attempts are logged

### Authorization

- READ operations: Instructor role required
- CREATE/UPDATE/DELETE operations: Instructor role required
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
- Maintains referential integrity with TA request data
- Supports soft deletion and data retention policies

### Error Handling

- Graceful degradation if audit logging fails
- Main operations continue even if audit logging is unavailable
- Comprehensive error logging for debugging

## Usage Examples

### Creating a TA Request (with audit logging)

```typescript
// The API automatically logs the creation
const response = await fetch("/api/instructor/ta-requests", {
  method: "POST",
  headers: {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  },
  body: JSON.stringify({
    offeringId: "offering-123",
    numberOfTAs: 2,
    totalHours: 100,
    requiredSkills: ["JavaScript", "React"],
  }),
});
```

### Viewing Audit Logs (Admin only)

```typescript
// Fetch TA request audit logs
const response = await fetch("/api/audit/ta-requests?limit=50&offset=0", {
  headers: {
    Authorization: `Bearer ${adminToken}`,
  },
});

const auditData = await response.json();
// Returns formatted audit logs with pagination info
```

## Testing

### Unit Tests

- TA request processor functionality
- Data extraction and formatting
- Error handling scenarios
- Filter and option configurations

### Integration Tests

- API endpoint audit logging
- Database operations with audit tracking
- Error handling and recovery
- Security and authorization

## Future Enhancements

### Potential Improvements

1. **Real-time Notifications**: Alert administrators of suspicious activity
2. **Advanced Analytics**: Trend analysis and reporting
3. **Export Functionality**: CSV/PDF export of audit logs
4. **Retention Policies**: Automated cleanup of old audit logs
5. **Performance Optimization**: Indexing and query optimization

### Monitoring and Alerting

1. **Failed Operations**: Alert on repeated failed attempts
2. **Unusual Patterns**: Detect unusual request patterns
3. **System Health**: Monitor audit logging system performance
4. **Data Integrity**: Verify audit log completeness

## Conclusion

The TA request audit logging implementation provides comprehensive tracking of all TA request operations while maintaining the existing functionality and security measures. The implementation follows established patterns in the codebase and integrates seamlessly with the existing audit infrastructure.

Key benefits:

- **Compliance**: Meets audit and compliance requirements
- **Security**: Tracks all access and modifications
- **Debugging**: Provides detailed operation history
- **Transparency**: Clear visibility into system operations
- **Scalability**: Designed to handle growing audit data
