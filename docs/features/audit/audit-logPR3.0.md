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
- **State Tracking**: Tracks before/after states (draft → submitted, nonexistent → submitted)
- **User Context**: Captures actor email, role, and client information
- **Error Handling**: Logs failed submissions with error details

## State Tracking
- **Before State**: "draft" (for updates) or "nonexistent" (for new applications)
- **After State**: "submitted" (for successful submissions)
- **Target**: "Ta_Application" (consistent with system naming)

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
- **TA Processor**: `src/lib/audit-processors/ta-application-processor.ts` - TA-specific processing
- **General API**: `src/app/api/audit/route.ts` - Cross-target audit queries
- **TA-Specific API**: `src/app/api/audit/ta-applications/route.ts` - TA application audit details
- **API Route**: `src/app/api/ta-workflow/submit-application/route.ts` - TA application submission
- **Audit Wrapper**: `src/utils/withAuditLog.ts` - Audit logging utilities
- **Audit Service**: `src/lib/audit.ts` - Core audit logging
- **Display Component**: `src/components/admin/audit/AuditLogsTable.tsx` - Audit display

## API Endpoints
- **General Audit**: `/api/audit` - Core audit information for all targets
- **TA Applications**: `/api/audit/ta-applications` - Detailed TA application audit information

## Display Format
The audit logs display includes:
- **Core Fields**: timestamp, email, role, action (UPDATE), target (Ta_Application)
- **State Information**: beforeState (draft/nonexistent), afterState (submitted)
- **Application Details**: Applicant name, applied term, student number
- **Full Details Modal**: Complete application information with applicant name in title

## Scalability Benefits
- **DRY Principle**: Core audit logic shared across all APIs
- **Single Responsibility**: Each API has a clear, focused purpose
- **Maintainability**: Changes to core logic affect all audit endpoints
- **Flexibility**: Each target can customize its data processing
- **Backward Compatibility**: General API maintains existing functionality

## Testing
- Verified audit logging for successful submissions
- Confirmed proper state tracking and user context extraction
- Tested error handling and failed submission logging
- Validated display format in admin audit table
- Tested both general and target-specific audit APIs
