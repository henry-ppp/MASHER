# Audit Logging Implementation - PR 3.0

## Overview

This PR implements a scalable audit logging architecture with both general and target-specific audit APIs. The implementation provides comprehensive audit tracking for TA application submissions, course management, and course offering management while establishing a reusable foundation for future audit requirements.

## Architecture

- **Base Audit Service**: Shared core functionality for all audit operations
- **General Audit API**: Handles cross-target queries and basic audit information
- **Target-Specific APIs**: Provide detailed, business-specific audit information
- **Reusable Components**: Common audit logic shared across all audit endpoints

## Audit Events

- **TA Application Submission**: Logs successful and failed application submissions
- **TA Assignment**: Logs successful and failed TA assignments to course sections
- **Instructor Assignment**: Logs successful and failed instructor assignments to course offerings
- **Instructor Removal**: Logs successful and failed instructor removals from course offerings
- **Course Management**: Logs course creation, updates, and deletion operations
- **Course Offering Management**: Logs course offering creation, updates, and deletion operations
- **User Management**: Logs user creation, updates, deactivation, and reactivation operations
- **State Tracking**: Tracks before/after states (draft → submitted, nonexistent → submitted, unassigned → assigned, assigned → removed)
- **User Context**: Captures actor email, role, and client information
- **Error Handling**: Logs failed submissions, assignments, removals, and user management operations with error details

## State Tracking

- **TA Applications**:
  - Before State: "draft" (for updates) or "nonexistent" (for new applications)
  - After State: "submitted" (for successful submissions)
  - Target: "Ta_Application"
- **TA Assignments**:
  - Before State: "unassigned"
  - After State: "assigned" (for successful assignments)
  - Target: "Ta_Assignment"
- **Instructor Assignments**:
  - Before State: "unassigned"
  - After State: "assigned" (for successful assignments)
  - Target: "Instructor_Assignment"
- **Instructor Removals**:
  - Before State: "assigned"
  - After State: "removed" (for successful removals)
  - Target: "Instructor_Assignment"
- **Course Operations**:
  - Before State: Previous course data (for updates) or null (for creation)
  - After State: New course data (for creation/updates) or null (for deletion)
  - Target: "courses"
- **Course Offering Operations**:
  - Before State: Previous offering data (for updates) or null (for creation)
  - After State: New offering data (for creation/updates) or null (for deletion)
  - Target: "course_offerings"
- **User Management Operations**:
  - Before State: Previous user data (for updates) or null (for creation)
  - After State: New user data (for creation/updates) or null (for deactivation)
  - Target: "user_management"

## User Context Extraction

- **Actor**: User's email address (e.g., "student1@ubc.ca")
- **Role**: User's role (e.g., "student", "admin", "ta_scheduler")
- **Client Info**: IP address, user agent, timestamp

## Database Integration

- Uses existing `auditLogs` table with `jsonb` fields for flexible data storage
- Stores full application details in `afterState` field
- Maintains backward compatibility with existing audit structure

## Code Structure

- **Base Service**: `src/lib/audit-service.ts` - Core audit functionality
- **TA Application Processor**: `src/lib/audit-processors/ta-application-processor.ts` - TA application processing
- **TA Assignment Processor**: `src/lib/audit-processors/ta-assignment-processor.ts` - TA assignment processing
- **Instructor Assignment Processor**: `src/lib/audit-processors/instructor-assignment-processor.ts` - Instructor assignment processing
- **General API**: `src/app/api/audit/route.ts` - Cross-target audit queries
- **TA Application API**: `src/app/api/audit/ta-applications/route.ts` - TA application audit details
- **TA Assignment API**: `src/app/api/audit/ta-assignments/route.ts` - TA assignment audit details
- **Instructor Assignment API**: `src/app/api/audit/instructor-assignments/route.ts` - Instructor assignment audit details
- **User Management API**: `src/app/api/audit/user-management/route.ts` - User management audit details
- **TA Application Route**: `src/app/api/ta-workflow/submit-application/route.ts` - TA application submission
- **TA Assignment Route**: `src/app/api/ta-assigning/assign/route.ts` - TA assignment creation
- **Instructor Assignment Route**: `src/app/api/admin/instructors/route.ts` - Instructor assignment creation
- **Instructor Removal Route**: `src/app/api/admin/instructors/[id]/route.ts` - Instructor assignment removal
- **Course Management Routes**:
  - `src/app/api/admin/courses/route.ts` - Course creation
  - `src/app/api/admin/courses/[id]/route.ts` - Course updates and deletion
- **Course Offering Management Routes**:
  - `src/app/api/admin/offerings/route.ts` - Course offering creation, updates, and deletion
  - `src/app/api/admin/offerings/[id]/route.ts` - Individual course offering operations
- **User Management Routes**:
  - `src/app/api/admin/users/route.ts` - User creation, updates, deactivation, and reactivation
- **Audit Wrapper**: `src/utils/withAuditLog.ts` - Audit logging utilities
- **Audit Service**: `src/lib/audit.ts` - Core audit logging
- **Display Component**: `src/components/admin/audit/AuditLogsTable.tsx` - Audit display
- **Field Labels**: `src/components/admin/audit/audit-field-labels.ts` - User-friendly field labels

## API Endpoints

- **General Audit**: `/api/audit` - Core audit information for all targets
- **TA Applications**: `/api/audit/ta-applications` - Detailed TA application audit information
- **TA Assignments**: `/api/audit/ta-assignments` - Detailed TA assignment audit information
- **Instructor Assignments**: `/api/audit/instructor-assignments` - Detailed instructor assignment audit information
- **User Management**: `/api/audit/user-management` - Detailed user management audit information

## Academic Management Audit Coverage

### Course Management

- **CREATE**: Logs new course creation with subject, number, title, description, and course code
- **UPDATE**: Logs course modifications with before/after state comparison
- **DELETE**: Logs course deletion with before state for recovery purposes
- **Target**: "courses"
- **Audit Details**: Course subject, number, title, description, course code (subject + number), course ID

### Course Offering Management

- **CREATE**: Logs new course offering creation with course, term, section, seats, status, dates, and syllabus URL

### User Management

- **CREATE**: Logs new user creation with email, username, name, and assigned roles
- **UPDATE**: Logs user modifications with before/after state comparison including role changes
- **DEACTIVATE**: Logs user deactivation (soft delete) with user details and deactivation reason
- **REACTIVATE**: Logs user reactivation with user details and reactivation reason
- **Target**: "user_management"
- **Audit Details**: User email, username, first/last name, roles, creation/update/deactivation/reactivation details
- **UPDATE**: Logs offering modifications with before/after state comparison
- **DELETE**: Logs offering deletion with before state for recovery purposes
- **Target**: "course_offerings"
- **Audit Details**: Course ID, term ID, section, seats, status, start/end dates, syllabus URL, offering ID

### Audit Strategy

- **Read Operations**: No audit logging for GET requests to reduce noise and improve performance
- **Write Operations**: Comprehensive audit logging for all CREATE, UPDATE, and DELETE operations
- **State Preservation**: Before/after states captured for all modifications to enable change tracking
- **User Attribution**: All operations attributed to the authenticated user with role information

## Display Format

The audit logs display includes:

- **Core Fields**: timestamp, email, role, action (UPDATE/CREATE/DELETE), target (Ta_Application/Ta_Assignment/Instructor_Assignment/courses/course_offerings)
- **State Information**: beforeState (draft/nonexistent/unassigned/assigned/previous_data), afterState (submitted/assigned/removed/new_data)
- **Application Details**: Applicant name, applied term, student number
- **Assignment Details**: TA name, course and section, instructor, term, duty, hours
- **Instructor Details**: Instructor name, course and section, term
- **Course Details**: Subject, number, title, description, course code
- **Offering Details**: Course ID, term ID, section, seats, status, dates, syllabus URL
- **Full Details Modal**: Complete application/assignment/course/offering information with relevant details

## Scalability Benefits

- **DRY Principle**: Core audit logic shared across all APIs
- **Single Responsibility**: Each API has a clear, focused purpose
- **Maintainability**: Changes to core logic affect all audit endpoints
- **Flexibility**: Each target can customize its data processing
- **Backward Compatibility**: General API maintains existing functionality
- **Performance Optimization**: Read operations excluded from audit logging to reduce overhead

## Testing

- Verified audit logging for successful TA application submissions
- Verified audit logging for successful TA assignments
- Verified audit logging for successful instructor assignments
- Verified audit logging for successful instructor removals
- Verified audit logging for course creation, updates, and deletion
- Verified audit logging for course offering creation, updates, and deletion
- Confirmed proper state tracking and user context extraction
- Tested error handling and failed submission/assignment/removal logging
- Validated display format in admin audit table
- Tested both general and target-specific audit APIs
- Confirmed read operations do not generate audit logs
- Comprehensive test suite for all audit processors
