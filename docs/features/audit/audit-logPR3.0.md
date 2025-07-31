# TA Application Audit Logging Implementation

## Overview

Audit logging for TA application submissions tracks all successful and failed submissions in the MASHER system, providing administrators with a complete audit trail with clear state transitions and detailed application information.

## Implementation

### Audit Events

- **Successful**: `UPDATE` action on `Ta_Application` target - logs application submission with state transition
- **Failed**: `TA_APPLICATION_SUBMISSION_FAILED` - logs error message, user ID, form data keys

### State Tracking

- **Before State**: `"draft"` (for updates) or `"nonexistent"` (for new applications)
- **After State**: `"submitted"` (for successful submissions)

### User Context Extraction

1. Uses user's email as actor identifier
2. Falls back to userId/email from form data
3. Defaults to 'unknown@ubc.ca' with 'student' role

### Database Integration

Uses existing `audit_logs` table with actor (email), action, target, beforeState, afterState, timestamp, and role fields.

### Error Handling

- Non-intrusive: audit failures don't affect main operations
- Graceful degradation with fallback user context
- Console logging for failed audit attempts

## Code Structure

```typescript
const auditResult = await withSimpleAuditLog(
  async () => {
    // Main application submission logic
    return { success: true, applicationId: taApplication.id };
  },
  user,
  "UPDATE",
  "Ta_Application",
  {
    ...applicationSummary,
    beforeState: existingAppData ? "draft" : "nonexistent",
    afterState: "submitted",
    applicantName: `${firstName} ${lastName}`,
  }
);
```

## Display Format

Audit log entries show:

- **Actor**: User's email (e.g., `student1@ubc.ca`)
- **Action**: `UPDATE`
- **Target**: `Ta_Application`
- **Before State**: `draft` or `nonexistent`
- **After State**: `submitted`
- **Details**: Include applicant's full name as "Application: Frank Herbert"

## Security & Performance

- Data sanitization removes sensitive information
- Admin-only access to audit logs
- Asynchronous logging doesn't block operations
- Audit logs retained indefinitely for compliance

## Display

Admin audit logs page (`/admin/audit-logs`) shows actor (email), action, target, timestamp, and details with filtering by date, user, action type, and target entity. Details modal displays comprehensive application information including applicant name.
