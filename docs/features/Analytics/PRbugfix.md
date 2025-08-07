# PR Bug Fix Notes

## Instructor Notification Functionality Implementation

### Overview

Implemented the "Notify Instructor" button functionality in the SchedulerTable component to send reminders to instructors who haven't submitted their TA requests yet.

### Changes Made

#### 1. New API Endpoint: `/api/notifications/instructor-ta-reminder/route.ts`

- **Purpose**: Handles sending TA request reminders to instructors
- **Authentication**: Requires admin, ta_scheduler, or super_admin role
- **Input**: Requires `courseId` and `termCode` in request body
- **Functionality**:
  - Validates course and term existence
  - Finds all course offerings for the specified course and term
  - Identifies instructors assigned to those offerings
  - Checks which instructors haven't submitted TA requests
  - Sends notifications to instructors without requests
  - Returns success/error response with details

#### 2. Updated SchedulerTable Component (`src/components/scheduler/SchedulerTable.tsx`)

- **Modified `handleNotifyInstructor` function**:

  - Now accepts course data as parameter
  - Makes API call to instructor-ta-reminder endpoint
  - Handles authentication token retrieval
  - Provides user feedback via toast notifications
  - Includes error handling for various scenarios

- **Updated Button Click Handler**:
  - Changed from `onClick={handleNotifyInstructor}` to `onClick={() => handleNotifyInstructor(row)}`
  - Now passes course data to the notification function

#### 3. Permission Fix for Super Admin

- **Issue**: Super admin users couldn't send instructor notifications
- **Fix**: Updated permission check in API endpoint to include `super_admin` role
- **Before**: `admin` and `ta_scheduler` only
- **After**: `admin`, `ta_scheduler`, and `super_admin`

### Technical Details

#### Database Queries

- Uses Drizzle ORM for database operations
- Joins `courseOfferings`, `courses`, `terms`, `instructors`, and `taRequests` tables
- Filters by course ID, term ID, and checks for existing TA requests

#### Notification Service Integration

- Uses existing `notificationService.createDualNotification()` method
- Creates notifications with metadata including:
  - Type: 'ta_request_reminder'
  - Course information (ID, name)
  - Term information (code, name)

#### Error Handling

- Comprehensive error handling for:
  - Authentication failures
  - Missing course/term data
  - No instructor assignments
  - API failures
  - Database errors

### User Experience

- **Button Visibility**: Only appears for courses with "Pending TA request" status
- **Visual Feedback**: Toast notifications for success/error states
- **Loading States**: Button shows loading state during API call
- **Clear Messaging**: Informative success/error messages

### Testing Considerations

- Test with different user roles (admin, ta_scheduler, super_admin)
- Verify notifications are sent only to instructors without TA requests
- Test error scenarios (invalid course/term, no instructors, etc.)
- Verify notification content and metadata

### Files Modified

1. `src/app/api/notifications/instructor-ta-reminder/route.ts` (new file)
2. `src/components/scheduler/SchedulerTable.tsx` (updated)

### Dependencies

- Uses existing notification service (`@/lib/notifications/notificationService`)
- Uses existing authentication system (`@/lib/auth/jwt`)
- Uses existing database schema and Drizzle ORM

## Filtered CSV Export Functionality Implementation

### Overview

Updated the CSV export functionality to export only the filtered courses instead of all courses, providing users with more precise data export capabilities.

### Changes Made

#### 1. New API Endpoint: `/api/csv/export/filtered/route.ts`

- **Purpose**: Handles exporting filtered course data as CSV
- **Authentication**: Requires admin, ta_scheduler, or super_admin role
- **Input**: Requires `courses` array in request body (filtered CourseData[])
- **Functionality**:
  - Validates authentication and permissions
  - Accepts filtered course data from frontend
  - Generates CSV with comprehensive course information
  - Returns CSV file for download

#### 2. Updated SchedulerTable Component (`src/components/scheduler/SchedulerTable.tsx`)

- **Modified `handleExportFilteredCSV` function**:

  - Now sends filtered data to new API endpoint
  - Includes authentication token in request
  - Provides user feedback via toast notifications
  - Includes proper error handling
  - Shows success message with number of exported courses

- **Updated Button Functionality**:
  - Changed from `handleExportAllCSV` to `handleExportFilteredCSV`
  - Now exports only the currently filtered/displayed courses
  - Maintains same UI but with improved functionality

### Technical Details

#### CSV Format

The exported CSV includes the following columns:

- Course
- Term
- TAs Requested
- TAs Assigned
- TAs with Heavy Load
- Average Sections per TA
- Course Status
- Instructor Assigned
- Has TA Request
- Total Hours Requested
- Total Hours Assigned

#### Data Flow

1. User applies filters in SchedulerFilters component
2. Filtered data is passed to SchedulerTable as `data` prop
3. Export button sends filtered data to `/api/csv/export/filtered`
4. API generates CSV from the filtered data
5. File is downloaded with name `filtered_courses.csv`

### User Experience

- **Precise Export**: Only exports courses that match current filters
- **Visual Feedback**: Toast notifications for success/error states
- **Authentication**: Proper token validation and error handling
- **File Naming**: Clear filename indicating filtered content

### Testing Considerations

- Test with various filter combinations
- Verify CSV contains only filtered courses
- Test authentication and permission requirements
- Verify CSV format and data accuracy
- Test with empty filtered results

### Files Modified

1. `src/app/api/csv/export/filtered/route.ts` (new file)
2. `src/components/scheduler/SchedulerTable.tsx` (updated)

### Dependencies

- Uses existing authentication system (`@/lib/auth/jwt`)
- Uses existing CourseData type (`@/types/ta-scheduler`)
- Uses existing toast notification system
