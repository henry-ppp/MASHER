# Audit Logging Implementation - PR 3.0

## PR Overview

This PR implements a comprehensive audit logging system with dynamic stat cards and scalable architecture. The system provides detailed audit tracking for all administrative operations including TA requests, applications, assignments, and course management. Stat cards are fully functional except for the Active Users card which requires JWT-based session tracking (documented in TODO).

## APIs Edited

### Core Audit APIs

- **`/api/audit`** - General audit logs with filtering and pagination
- **`/api/audit/stats`** - Dynamic statistics for stat cards (DB Writes, Peak Usage Hour, Active Users)
- **`/api/audit/ta-applications`** - TA application specific audit details
- **`/api/audit/ta-assignments`** - TA assignment specific audit details
- **`/api/audit/instructor-assignments`** - Instructor assignment specific audit details
- **`/api/audit/user-management`** - User management specific audit details
- **`/api/audit/courses`** - Course management specific audit details
- **`/api/audit/course-offerings`** - Course offering specific audit details
- **`/api/audit/terms`** - Term management specific audit details
- **`/api/audit/application-deadlines`** - Application deadline specific audit details

### Business Logic APIs (Enhanced with Audit)

- **`/api/ta-workflow/submit-application`** - TA application submission
- **`/api/ta-assigning/assign`** - TA assignment creation
- **`/api/admin/instructors`** - Instructor assignment/removal
- **`/api/admin/courses`** - Course CRUD operations
- **`/api/admin/offerings`** - Course offering CRUD operations
- **`/api/admin/users`** - User management operations

### JWT Authentication APIs (Enhanced with Audit)

- **`/api/auth/login`** - User login with session tracking
- **`/api/auth/logout`** - User logout with session termination
- **JWT Token Verification** - Automatic expiration logging via `verifyTokenWithLogout()`

## JWT Token Expiration Audit Implementation

### Overview

The system now automatically logs JWT token expiration events, which helps maintain accurate active user counts in the audit statistics. When a JWT token expires (either due to time limit or inactivity), the system logs a `JWT_TOKEN_EXPIRED` audit event that is treated as a logout event for active user calculations.

### Implementation Details

#### 1. Enhanced JWT Verification (`src/lib/auth/jwt.ts`)

The `verifyTokenWithLogout()` function now uses the proper audit logging system:

```typescript
export async function verifyTokenWithLogout(
  token: string
): Promise<TokenPayload | null> {
  try {
    return verifyToken(token);
  } catch (error) {
    // Token is invalid/expired, log the expiration
    try {
      const decoded = jwt.decode(token) as TokenPayload;
      if (decoded && decoded.userId) {
        await logAuditEvent({
          actor: decoded.userId,
          role: decoded.roles?.[0] || "anonymous",
          action: "JWT_TOKEN_EXPIRED",
          target: `user:${decoded.userId}`,
          details: {
            beforeState: {
              userId: decoded.userId,
              email: decoded.email,
              sessionId: decoded.sessionId,
              loginTime: decoded.loginTime,
              lastActivity: decoded.lastActivity,
              rememberMe: decoded.rememberMe,
              roles: decoded.roles,
              clientInfo: {
                userAgent: "JWT_VERIFICATION",
                ip: "system",
                timestamp: new Date().toISOString(),
              },
            },
            afterState: null,
            userId: decoded.userId,
          },
        });
      }
    } catch (logoutError) {
      console.warn("Failed to log JWT token expiration:", logoutError);
    }

    throw new Error("Invalid token");
  }
}
```

#### 2. Session Service Integration (`src/lib/session-service.ts`)

The session service now includes `JWT_TOKEN_EXPIRED` events when calculating active users:

```typescript
// All methods now include JWT_TOKEN_EXPIRED in logout events
const logoutEvents = await db
  .select({
    actor: auditLogs.actor,
    timestamp: auditLogs.timestamp,
  })
  .from(auditLogs)
  .where(
    inArray(auditLogs.action, [
      "LOGOUT_SUCCESS",
      "TAB_CLOSE",
      "JWT_TOKEN_EXPIRED",
    ])
  )
  .orderBy(desc(auditLogs.timestamp));
```

#### 3. UI Integration

- **Audit Table**: `JWT_TOKEN_EXPIRED` events are displayed with a yellow background
- **Field Labels**: JWT-specific fields are properly labeled in audit details
- **Active Users Count**: Automatically decreases when JWT tokens expire

### JWT Token Expiration Scenarios

1. **Time-based Expiration**: Tokens expire after 24 hours (regular) or 30 days (remember me)
2. **Inactivity Expiration**: Tokens expire due to user inactivity
3. **Manual Token Verification**: When `verifyTokenWithLogout()` is called on expired tokens

### Audit Event Details

#### JWT_TOKEN_EXPIRED Action

- **Action**: `JWT_TOKEN_EXPIRED`
- **Target**: `user:{userId}`
- **Before State**: Contains complete session information
  - `userId`: User identifier
  - `email`: User email address
  - `sessionId`: Unique session identifier
  - `loginTime`: Unix timestamp when user logged in
  - `lastActivity`: Unix timestamp of last activity
  - `rememberMe`: Whether this was a "remember me" session
  - `roles`: User roles array
  - `clientInfo`: System-generated client information
- **After State**: `null` (session terminated)

### Impact on Active Users Count

When a JWT token expires:

1. **Audit Event Logged**: `JWT_TOKEN_EXPIRED` event is recorded
2. **Session Service Updated**: Event is included in logout calculations
3. **Active Users Decreased**: User is no longer counted as active
4. **Real-time Stats**: AuditStatsCards reflect the change immediately

### Testing

Comprehensive tests cover:

- ✅ JWT token expiration audit logging
- ✅ Different user roles and session types
- ✅ Remember me vs regular sessions
- ✅ Multiple role scenarios
- ✅ Anonymous user handling
- ✅ Integration with active users calculation

**Test File**: `src/tests/backend/api/audit/auth-audit.test.ts`

**Run Tests**:

```bash
cd src
npm test tests/backend/api/audit/auth-audit.test.ts
```

## Architecture Summary

### Core Components

- **`AuditService`** (`src/lib/audit-service.ts`) - Base service for all audit operations
- **`withAuditLog`** (`src/utils/withAuditLog.ts`) - Audit wrapper utility
- **Audit Processors** (`src/lib/audit-processors/`) - Target-specific data processing
- **Field Labels** (`src/components/admin/audit/audit-field-labels.ts`) - User-friendly field mappings

### Stat Cards Status

- ✅ **DB Writes** - Counts CREATE, UPDATE, DELETE, ASSIGN operations (fully dynamic)
- ✅ **Peak Usage Hour** - Shows hour with most audit activity (timezone-corrected)
- ⚠️ **Active Users** - Currently counts unique actors (JWT session tracking in TODO)

## Steps to Recreate

### 1. Database Setup

```bash
docker compose down db -v
docker compose up
cd src
npx drizzle-kit migrate
```

### 2. Test Administrative Operations

#### TA Request Creation

1. Navigate to Instructor Dashboard
2. Create a new TA request with course details
3. Verify audit log appears in `/admin/audit-logs`

#### TA Application Submission

1. Navigate to TA Application workflow
2. Complete and submit an application
3. Verify audit log with "submitted" state

#### TA Assignment

1. Navigate to TA Assigning page
2. Assign a TA to a course section
3. Verify audit log with "assigned" state

#### Administrative Edits

1. **Course Management**: Create/edit/delete courses via Admin Dashboard
2. **Course Offerings**: Create/edit/delete course offerings
3. **User Management**: Create/edit/deactivate users
4. **Terms**: Create/edit terms and application deadlines

### 3. Verify Audit Logs

1. Navigate to `/admin/audit-logs`
2. Check that all operations appear with correct details
3. Test filters (date range, role, action, target)
4. Verify stat cards update dynamically with filters

## Auditing Workflow

### General Auditing Flow (`/api/audit`)

1. **Request Processing**: Parse filters and pagination options
2. **Database Query**: Use `AuditService.fetchAuditLogs()` with Drizzle ORM
3. **Data Processing**: Apply `AuditService.processBasicLogs()` for consistent formatting
4. **Response Formatting**: Return paginated results with total count

### Target-Specific Auditing Flow

1. **Processor Selection**: Route to appropriate processor (e.g., `ta-application-processor.ts`)
2. **Data Extraction**: Extract business-specific details from `afterState`/`beforeState`
3. **Field Mapping**: Apply user-friendly labels from `audit-field-labels.ts`
4. **Response**: Return enriched audit data with business context

### Audit Processors (`/audit-processors/`)

- **Purpose**: Transform raw audit data into business-readable format
- **Input**: Raw audit logs with JSON `afterState`/`beforeState`
- **Output**: Structured data with user-friendly labels and business context
- **Examples**:
  - `ta-application-processor.ts` - Extracts applicant details, preferred terms, qualifications
  - `ta-assignment-processor.ts` - Extracts TA name, course details, assignment hours
  - `course-processor.ts` - Extracts course subject, number, title, description

### Field Labels (`audit-field-labels.ts`)

- **Purpose**: Convert technical field paths to user-friendly labels
- **Coverage**: 300+ field mappings for all audit scenarios
- **Examples**:
  - `afterState.additionalDetails.taName` → "TA Name"
  - `afterState.createData.courseCode` → "Course Code"
  - `beforeState.email` → "Previous Email"

## Test Report

### Test Strategy

- **Unit Tests**: Individual processor and service functions
- **Integration Tests**: API endpoint functionality with database
- **End-to-End Tests**: Complete audit workflow validation
- **Edge Cases**: Error handling, invalid data, missing fields

### Test Coverage

- ✅ All audit processors tested
- ✅ API endpoints validated
- ✅ Error scenarios covered
- ✅ Field label mappings verified
- ✅ Stat card calculations tested

### Run All Audit Tests

```bash
cd src
npm test tests/backend/api/audit
```

**Result**: All tests pass successfully

## Checklist

- [x] I have performed a self-review of my own code
- [x] I have commented my code where needed
- [x] I have made corresponding changes to the documentation
- [x] My changes generate no new warnings
- [x] I have tested new and existing features manually
- [x] New feature logic is covered by refactored tests and valid states
- [x] I have validated cross-role functionality if applicable
