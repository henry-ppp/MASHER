# Audit Logging Implementation - PR 3.0

## Overview

This PR implements a scalable audit logging architecture with both general and target-specific audit APIs. The implementation provides comprehensive audit tracking for TA application submissions while establishing a reusable foundation for future audit requirements.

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
- **State Tracking**: Tracks before/after states (draft → submitted, nonexistent → submitted, unassigned → assigned, assigned → removed)
- **User Context**: Captures actor email, role, and client information
- **Error Handling**: Logs failed submissions, assignments, and removals with error details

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

## User Context Extraction

- **Actor**: User's email address (e.g., "student1@ubc.ca")
- **Role**: User's role (e.g., "student")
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
- **TA Application Route**: `src/app/api/ta-workflow/submit-application/route.ts` - TA application submission
- **TA Assignment Route**: `src/app/api/ta-assigning/assign/route.ts` - TA assignment creation
- **Instructor Assignment Route**: `src/app/api/admin/instructors/route.ts` - Instructor assignment creation
- **Instructor Removal Route**: `src/app/api/admin/instructors/[id]/route.ts` - Instructor assignment removal
- **Audit Wrapper**: `src/utils/withAuditLog.ts` - Audit logging utilities
- **Audit Service**: `src/lib/audit.ts` - Core audit logging
- **Display Component**: `src/components/admin/audit/AuditLogsTable.tsx` - Audit display

## API Endpoints

- **General Audit**: `/api/audit` - Core audit information for all targets
- **TA Applications**: `/api/audit/ta-applications` - Detailed TA application audit information
- **TA Assignments**: `/api/audit/ta-assignments` - Detailed TA assignment audit information
- **Instructor Assignments**: `/api/audit/instructor-assignments` - Detailed instructor assignment audit information

## Display Format

The audit logs display includes:

- **Core Fields**: timestamp, email, role, action (UPDATE/CREATE/DELETE), target (Ta_Application/Ta_Assignment/Instructor_Assignment)
- **State Information**: beforeState (draft/nonexistent/unassigned/assigned), afterState (submitted/assigned/removed)
- **Application Details**: Applicant name, applied term, student number
- **Assignment Details**: TA name, course and section, instructor, term, duty, hours
- **Instructor Details**: Instructor name, course and section, term
- **Full Details Modal**: Complete application/assignment information with relevant details

## Scalability Benefits

- **DRY Principle**: Core audit logic shared across all APIs
- **Single Responsibility**: Each API has a clear, focused purpose
- **Maintainability**: Changes to core logic affect all audit endpoints
- **Flexibility**: Each target can customize its data processing
- **Backward Compatibility**: General API maintains existing functionality

## Testing

- Verified audit logging for successful TA application submissions
- Verified audit logging for successful TA assignments
- Verified audit logging for successful instructor assignments
- Verified audit logging for successful instructor removals
- Confirmed proper state tracking and user context extraction
- Tested error handling and failed submission/assignment/removal logging
- Validated display format in admin audit table
- Tested both general and target-specific audit APIs
- Comprehensive test suite for all audit processors
