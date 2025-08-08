# PR Description: Instructor Quick Assign & Notification Features

## Essential Changes

### 1. **Instructor Quick Assignment Bug Fix**

- **Issue**: Quick assign button for instructors was not functional due to missing props and callback handling
- **Fix**: Updated `InstructorAssignment` component to accept preselection parameters and handle assignment callbacks
- **Impact**: Schedulers can now quickly assign instructors to courses with missing instructor assignments

### 2. **Instructor Notification System**

- **Issue**: "Notify Instructor" button was placeholder functionality
- **Fix**: Implemented complete notification system to remind instructors about missing TA requests
- **Impact**: Schedulers can now send automated reminders to instructors who haven't submitted TA requests

### 3. **Filtered CSV Export**

- **Issue**: Export CSV button exported all courses instead of filtered results
- **Fix**: Created new endpoint to export only currently filtered/displayed courses
- **Impact**: Users get precise data exports matching their current view and filters

### 4. **Super Admin Permission Fix**

- **Issue**: Super admin users couldn't access instructor notification functionality
- **Fix**: Added `super_admin` role to permission checks
- **Impact**: All administrative roles now have consistent access to notification features

## Steps to Recreate

### Testing Instructor Quick Assignment:

1. Login as admin/ta_scheduler/super_admin
2. Navigate to TA Scheduler Dashboard (`/ta-scheduler`)
3. Find a course with status "Instructor not assigned"
4. Click the blue "Assign" button on that course
5. **Expected**: Dialog opens with course preselected
6. Select an instructor and assign
7. **Expected**: Assignment succeeds, dialog closes, table refreshes with updated status

### Testing Instructor Notifications:

1. Login as admin/ta_scheduler/super_admin
2. Navigate to TA Scheduler Dashboard (`/ta-scheduler`)
3. Find a course with status "Pending TA request" (has instructor but no TA request)
4. Click the yellow "Notify" button on that course
5. **Expected**: Toast notification confirms reminder sent to instructor(s)
6. **Expected**: Instructor receives notification about missing TA request

### Testing Filtered CSV Export:

1. Login as admin/ta_scheduler/super_admin
2. Navigate to TA Scheduler Dashboard (`/ta-scheduler`)
3. Apply various filters (course, term, status checkboxes)
4. Observe filtered results in table (e.g., "Found: 5" instead of all courses)
5. Click "Export CSV" button
6. **Expected**: CSV file downloads containing only the 5 filtered courses
7. **Expected**: Success toast shows "Successfully exported 5 filtered courses to CSV"

### Testing Super Admin Access:

1. Login as super_admin user
2. Navigate to TA Scheduler Dashboard (`/ta-scheduler`)
3. Find course with "Pending TA request" status
4. Click "Notify" button
5. **Expected**: Notification sends successfully (no permission error)
6. Try CSV export and instructor assignment
7. **Expected**: All features work without permission issues

---

## Technical Implementation Details

### Files Modified/Created:

#### New Files:

1. `src/app/api/notifications/instructor-ta-reminder/route.ts` - Instructor notification API
2. `src/app/api/csv/export/filtered/route.ts` - Filtered CSV export API

#### Updated Files:

1. `src/components/admin/sections/InstructorAssignment.tsx` - Added props for preselection
2. `src/components/scheduler/SchedulerTable.tsx` - Updated notification and export handlers

### Key Technical Changes:

#### Instructor Assignment Component:

- Added `InstructorAssignmentProps` interface with preselection parameters
- Implemented automatic course expansion and assignment dialog opening
- Added callback handling for successful assignments

#### Notification System:

- Database queries to find instructors without TA requests
- Integration with existing notification service
- Comprehensive error handling and user feedback

#### CSV Export:

- POST endpoint accepting filtered course data
- Authentication and permission validation
- Comprehensive CSV format with all relevant course information

### Dependencies:

- Uses existing notification service (`@/lib/notifications/notificationService`)
- Uses existing authentication system (`@/lib/auth/jwt`)
- Uses existing database schema and Drizzle ORM
- Uses existing toast notification system
- Uses existing CourseData type (`@/types/ta-scheduler`)
