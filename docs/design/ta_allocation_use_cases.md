# TA Allocation and Management System

## Comprehensive Use Case Documentation with UML Overview

---

## UML Overview

> The system supports five primary actors:

- **User** (generic, becomes authenticated after login)
- **Student/TA**
- **Instructor**
- **TA Coordinator**
- **Admin**

*(Add actual UML diagram image or reference here)*

---

## 1. Account Management

### 1.1 Register Account
- **Actor**: TA, Instructor  
- **Description**: A user creates a new account by providing necessary credentials.  
- **Preconditions**: User is not already registered.  
- **Postconditions**: User account is created and verification email is sent.  
- **Normal Flow**:
  1. User enters email and password.
  2. System validates inputs and stores credentials.
  3. System sends verification email.
- **Exceptions**:
  - Email already registered.
  - Invalid email/password format.

  
### 1.2 Login
- **Actor**: TA, Instructor  
- **Description**: Authenticates user access.  
- **Preconditions**: Verified user account.  
- **Postconditions**: User directed to dashboard. 
- **Normal Flow**:
  1. User navigates to the login page.  
  2. User enters email and password.  
  3. System validates the email format and password structure.  
  4. System checks if the email exists in the database.  
  5. System verifies the password matches the stored hash for that email.  
  6. System checks if the email has been verified.  
  7. If all checks pass:  
      - System creates a session or token.  
      - System redirects the user to their respective dashboard (TA or Instructor).  
      - System logs the login timestamp.  
- **Alternate Flow – Unverified Account**  
  - Step 6: If the email is not verified:  
    - System displays a message: “Please verify your email before logging in.”  
    - Option to resend verification email is presented.  

  **Alternate Flow – Invalid Credentials**  
  - Step 5: If the password does not match:  
    - System displays an error message: “Incorrect email or password.”  
    - User may retry or click "Forgot Password."  

- **Exception Flow**  
  - **Database unavailable**:  
    - System displays: “Login service is temporarily unavailable. Please try again later.”  
  - **Too many failed attempts**:  
    - System temporarily locks the account and displays: “Too many failed attempts. Please try again in 10 minutes.”  
--- 
### 1.3 Manage Profile  
Includes:
- **1.3.1 Request Reset Password**  
- **1.3.2 Reset Password**  
- **1.3.3 Verify Email**  
- **1.3.4 Change Password**  
- **1.3.5 Edit Details**  

#### 1.3.1 Request Reset Password  
- **Actor**: TA, Instructor  
- **Description**: User initiates a password reset by providing their email.  
- **Preconditions**: User is registered.  
- **Postconditions**: Password reset link is sent to user's email.  

**Flow of Events**  
1. User navigates to "Forgot Password" page.  
2. User enters registered email.  
3. System verifies if the email exists.  
4. System sends a secure reset link to the user's email.  

**Exceptions**  
- Email not registered.  
- Email delivery failed.

---

#### 1.3.2 Reset Password  
- **Actor**: TA, Instructor  
- **Description**: User resets password via link.  
- **Preconditions**: User has received valid reset link.  
- **Postconditions**: Password updated and account unlocked.  

**Flow of Events**  
1. User clicks reset link in email.  
2. User is directed to password reset form.  
3. User enters and confirms a new password.  
4. System validates and stores new hashed password.  

**Exceptions**  
- Link expired or already used.  
- Weak password (policy violation).

---

#### 1.3.3 Verify Email  
- **Actor**: TA, Instructor  
- **Description**: Confirms user ownership of email address.  
- **Preconditions**: User has registered but not yet verified.  
- **Postconditions**: Email is verified and user gains full access.  

**Flow of Events**  
1. User receives a verification link after registration.  
2. User clicks the link.  
3. System verifies the token and activates the account.  

**Exceptions**  
- Token invalid or expired.  
- Email server failure.

---

#### 1.3.4 Change Password  
- **Actor**: TA, Instructor  
- **Description**: Authenticated user changes their password.  
- **Preconditions**: User is logged in.  
- **Postconditions**: Password updated.  

**Flow of Events**  
1. User opens profile settings.  
2. User enters current and new password.  
3. System verifies current password.  
4. New password is validated and updated.  

**Exceptions**  
- Current password incorrect.  
- New password violates policy.

---

#### 1.3.5 Edit Details  
- **Actor**: TA, Instructor  
- **Description**: User updates personal details like name or contact info.  
- **Preconditions**: User is authenticated.  
- **Postconditions**: Updated profile is saved.  

**Flow of Events**  
1. User navigates to profile page.  
2. User edits name, phone, etc.  
3. System validates and saves changes.  

**Exceptions**  
- Invalid input format.  
- Server error on update.
---
### 1.4 Create TA Profile
- **Actor**: TA  
- **Description**: Adds qualifications and preferences such as academic background, availability, and skills.  
- **Preconditions**: Authenticated as TA.  
- **Postconditions**: Profile saved and linked to TA account.  

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA logs into the system.  
2. TA navigates to the "Create Profile" or "My Profile" section.  
3. TA fills in required information (e.g., program of study, year, courses taken, availability, skills).  
4. TA optionally uploads supporting documents (e.g., résumé, transcript).  
5. TA submits the form.  
6. System validates all required fields.  
7. System saves the profile and confirms successful creation.  

**Alternate Flow – Partial Information**  
- If optional fields (e.g., documents) are missing:
  - System still saves the profile but flags it as incomplete.
  - TA receives a reminder to upload missing information later.

**Exception Flow**  
- **Missing required fields**:  
  - System displays an error indicating which fields are incomplete.  
- **Invalid file upload**:  
  - System rejects unsupported file types or files exceeding size limit.  
- **Session timeout**:  
  - Unsaved data is lost; user must re-authenticate and re-enter information.  

- **Exceptions**:  
  - Missing required fields.  
  - Invalid document upload.  
  - System/server error during submission.


---

## 2. TA Registration

### 2.1 Access TA Request Form
- **Actor**: TA, Instructor  
- **Description**: Opens the form to create, manage, and view TA requests for their course.  
- **Preconditions**: Instructor is logged in.  
- **Postconditions**: TA request form interface is displayed.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. Instructor logs in to the system.  
2. Instructor navigates to the TA Request section.  
3. System retrieves current and previous TA request data.  
4. System displays the request form interface with options to create, edit, or view requests.

**Exceptions**  
- Failed to load form due to server or data issues.  
- Instructor lacks permission (e.g., not assigned to a course).  

---

### 2.1.1 Save TA Request Draft  
- **Actor**: TA, Instructor  
- **Description**: Saves partially completed TA request without submitting.  
- **Preconditions**: Form is at least partially filled.  
- **Postconditions**: Draft saved and accessible for future editing.  

**Flow of Events**  
1. Instructor enters initial request data (e.g., number of TAs, preferred skills).  
2. Clicks “Save as Draft.”  
3. System validates and stores the draft.  

**Exceptions**  
- Required fields missing (warning but allows save).  
- Save failed due to network issues.

---

### 2.1.2 Submit TA Request  
- **Actor**: TA, Instructor  
- **Description**: Submits completed TA request for administrative review.  
- **Preconditions**: All required fields are filled.  
- **Postconditions**: Request moves to “submitted” state.  

**Flow of Events**  
1. Instructor completes the form.  
2. Clicks “Submit Request.”  
3. System validates the input.  
4. System updates the request status and stores it for review.  

**Exceptions**  
- Required fields missing.  
- Duplicate submission.  
- Submission fails due to server error.

---

### 2.1.3 Delete TA Request  
- **Actor**: TA, Instructor  
- **Description**: Removes a previously created TA request.  
- **Preconditions**: Request exists and is not yet processed.  
- **Postconditions**: Request permanently deleted.  

**Flow of Events**  
1. Instructor opens TA request list.  
2. Selects a request and clicks “Delete.”  
3. System asks for confirmation.  
4. Upon confirmation, system deletes the record.  

**Exceptions**  
- Request already in progress (cannot delete).  
- Server error during deletion.

---

### 2.1.4 Filter/Sort Requests  
- **Actor**: TA, Instructor  
- **Description**: Filters or sorts TA requests based on criteria like course, term, or status.  
- **Preconditions**: At least one request exists.  
- **Postconditions**: Filtered/sorted list displayed.  

**Flow of Events**  
1. Instructor selects filter or sort options.  
2. System applies filters and refreshes the list.  

**Exceptions**  
- Invalid filter criteria.  
- No matching results.

---

### 2.1.5 View TA Requests  
- **Actor**: Instructor  
- **Description**: Displays all current and historical TA requests.  
- **Preconditions**: Requests exist.  
- **Postconditions**: Requests shown with detailed view option.

#### 2.1.5.1 View Historical Requests  
- **Description**: Displays past TA requests.  
- **Postconditions**: Historical data visible in read-only mode.

#### 2.1.5.2 View Current Requests  
- **Description**: Displays active and editable TA requests.  
- **Postconditions**: User can continue editing or tracking these requests.

**Exceptions**  
- No requests found.  
- Permissions issue viewing a request.


### 2.2 Specify Request Form
- **Actor**: Instructor  
- **Description**: Specifies the requirements for TA support, including number of TAs, hours needed, qualifications, and skills.  
- **Preconditions**: Instructor is logged in and has access to the TA request form.  
- **Postconditions**: Request form is updated and ready for saving or submission.  

#### Flow of Events

**Main Flow (Success Scenario)**  
1. Instructor opens the TA request form.  
2. Enters details such as:  
   - Number of TAs required  
   - Total and per-TA hours  
   - Required qualifications or skills  
   - Preferred course experience  
3. Clicks "Update" or "Save."  
4. System validates inputs and stores the information.

**Exceptions**  
- Required fields left blank: system displays a warning.  
- Entered hours exceed limits: system prompts correction.  
- Save fails due to server or network error.

---

### 2.3 Upload Documents
- **Actor**: TA  
- **Description**: Allows TAs to upload required documents such as résumés and transcripts to support their applications.  
- **Preconditions**: User is authenticated as a TA.  
- **Postconditions**: Documents are stored and linked to the TA's profile.  

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA logs in and navigates to the document upload section.  
2. Selects files (e.g., résumé, transcript).  
3. System checks file type and size.  
4. TA clicks "Upload."  
5. System stores documents and updates the TA's profile.  

**Exceptions**  
- Unsupported file format (e.g., .exe): system rejects file and shows an error.  
- File size exceeds limit: system prompts user to reduce size.  
- Upload fails due to network issue: user asked to retry.


---

## 3. TA Allocation

### 3.1 View Assignment Conflicts
- **Actor**: TA Scheduler  
- **Description**: Identifies and displays schedule conflicts when assigning TAs to multiple courses.  
- **Postconditions**: Any overlapping assignments or availability issues are displayed.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA Scheduler accesses the allocation dashboard.  
2. Scheduler selects a TA or a course assignment.  
3. System scans TA availability, course schedules, and existing assignments.  
4. If conflicts are detected, system highlights conflicting time slots or workloads.  

**Exceptions**  
- TA has not declared availability: system shows "no availability data."  
- System fails to fetch current schedule due to backend issue.

---

### 3.2 TA Assignment
- **Actor**: TA Scheduler  
- **Description**: Assigns or removes TAs from specific courses.  
- **Preconditions**: TA profile exists and course is active.  
- **Postconditions**: Allocation records are updated in the system.  

#### Flow of Events

**Main Flow (Success Scenario)**  
1. Scheduler opens the assignment interface.  
2. Selects a course and available TA.  
3. System displays course needs and TA workload.  
4. Scheduler confirms assignment.  
5. System updates allocation database and reflects the change in the schedule.  

**Alternate Flow – Remove TA from Course**  
1. Scheduler selects assigned TA.  
2. Clicks “Remove from Course.”  
3. System confirms removal and updates the assignment records.

**Exceptions**  
- TA already exceeds allowable hours: system blocks assignment.  
- Course or TA not found: system shows error message.  
- Database update fails: system reverts changes and logs the error.


### 3.3 Place TA Cards on Calendar
- **Actor**: TA Scheduler  
- **Description**: Allows the TA Scheduler to assign TAs to time slots by dragging and dropping their cards onto a visual calendar.  
- **Preconditions**: TA assignments exist; scheduler is authenticated.  
- **Postconditions**: Calendar view is updated with scheduled TA sessions.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA Scheduler opens the visual calendar interface.  
2. TA assignment cards (with names, roles, course codes) are displayed in a sidebar.  
3. Scheduler drags a TA card to a time slot on the calendar.  
4. System checks for availability conflicts and maximum hour limits.  
5. If valid, system confirms the placement and updates the calendar.  

**Alternate Flow – Modify Placement**  
- Scheduler drags an existing card to a different time slot.  
- System updates the calendar accordingly.

**Exceptions**  
- TA not available during selected time: system shows conflict warning.  
- TA card overlaps with existing assignment: system prevents drop.  
- Drag-and-drop fails due to UI or browser issue: system reloads interface and prompts retry.


### 3.4 Export Allocations
- **Actor**: TA Scheduler  
- **Options**: CSV  
- **Description**: Allows the TA Scheduler to export finalized TA allocation data into downloadable files for reporting, sharing, or archival purposes.  
- **Preconditions**: Finalized TA allocation data exists.  
- **Postconditions**: Exported file is generated and made available for download.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA Scheduler navigates to the allocation export section.    
2. Optionally filters data (e.g., by course, term, TA).  
3. Clicks “Export.”  
4. System gathers and formats the data.  
5. System generates the export file.  
6. System provides a link or download prompt for the file.

**Exceptions**  
- No data available: system shows "Nothing to export" message.  
- File generation failure: system shows error and logs the issue.  
- Download interrupted due to network issue: system prompts retry.

---

## Use Case 4: TA Application

### 4.1 View Openings
- **Actor**: TA  
- **Description**: Allows TAs to browse available TA positions across courses and terms.  
- **Preconditions**: TA is logged in and has a complete profile.  
- **Postconditions**: List of available openings is displayed.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA logs into the system.  
2. Navigates to “Open Positions” or “Apply for TA Roles.”  
3. System displays a list of open TA positions with filters (e.g., by department, course, term).  
4. TA can click on any listing to see details.  

**Exceptions**  
- No available openings: system shows a message with refresh suggestion.  
- Filter returns no results: prompt to reset filters.  

---

### 4.2 Apply to Openings
- **Actor**: TA  
- **Description**: Submit an application for a selected TA opening.  
- **Preconditions**: TA has viewed openings and selected one.  
- **Postconditions**: Application is submitted and logged in the system.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. TA views an opening and clicks “Apply.”  
2. System checks if required documents are uploaded.  
3. TA completes the application form (if needed).  
4. TA confirms and submits the application.  
5. System stores the application and sends confirmation.

**Exceptions**  
- Required documents missing: system blocks application and prompts upload.  
- Duplicate application for the same role: system shows warning.  
- Submission fails due to server error: retry option shown.

---

### 4.2.1 Withdraw Application
- **Actor**: TA  
- **Description**: Allows a TA to cancel a previously submitted application.  
- **Preconditions**: Application has been submitted and is still under review.  
- **Postconditions**: Application is marked as withdrawn.

**Flow of Events**  
1. TA navigates to “My Applications.”  
2. Clicks “Withdraw” on the desired application.  
3. System confirms action.  
4. Application status updates to “Withdrawn.”

**Exceptions**  
- Application already processed: system prevents withdrawal.  
- Server error: system fails to update status and logs issue.

---

### 4.2.2 View Application Status
- **Actor**: TA  
- **Description**: View the current status of all submitted applications.  
- **Preconditions**: TA has submitted one or more applications.  
- **Postconditions**: Statuses are shown (e.g., Under Review, Accepted, Rejected, Withdrawn).

**Flow of Events**  
1. TA navigates to the “Application Status” page.  
2. System fetches application records.  
3. Displays current status for each role applied.  

**Exceptions**  
- Application data not found: system shows “No records available.”  
- Load failure: retry prompt shown.

---

## Use Case 5: TA Feedback

### 5.1 Fill Out End-of-Term Forms
- **Actor**: Instructor  
- **Description**: Instructors complete structured feedback forms about their assigned TAs at the end of the term.  
- **Preconditions**: Term has ended; TA was assigned to the course.  
- **Postconditions**: Feedback form is submitted and stored.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. Instructor logs into the system and navigates to “TA Feedback.”  
2. System displays a list of TAs assigned to the instructor's courses.  
3. Instructor selects a TA and opens the end-of-term form.  
4. Completes structured fields (e.g., professionalism, communication, punctuality).  
5. Submits the form.  
6. System saves the feedback and confirms submission.

**Exceptions**  
- Form not available yet: system informs instructor to wait for term completion.  
- Submission failure due to server error: system logs issue and prompts retry.

---

### 5.2 Make Comments
- **Actor**: Instructor  
- **Description**: Allows instructors to provide qualitative, open-ended feedback on a TA’s performance.  
- **Preconditions**: Instructor is assigned a TA and has access to the feedback module.  
- **Postconditions**: Comments are saved and linked to the TA’s record.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. Instructor navigates to the feedback section.  
2. Selects a TA from the list.  
3. Enters qualitative comments describing the TA’s strengths, areas for improvement, or notable contributions.  
4. Clicks “Submit.”  
5. System stores the comments in the TA’s feedback history.

**Exceptions**  
- Empty comment submission: system prompts the user to enter text.  
- Save fails due to server or connection issue: system notifies and retries.

---

### 5.3 Search Past Feedback
- **Actor**: Instructor, Admin  
- **Description**: Enables users to search historical TA feedback records.  
- **Preconditions**: Feedback data exists.  
- **Postconditions**: List of relevant feedback entries is displayed.

#### Flow of Events

**Main Flow (Success Scenario)**  
1. User accesses the feedback archive.  
2. Enters search criteria (e.g., TA name, term, rating range).  
3. System filters and displays matching records.

**Exceptions**  
- No records match search: system displays “No results found.”  
- Search fails due to backend error: system prompts retry.

##### 5.3.1 View Past Feedback
- **Description**: Allows viewing of detailed feedback entries from previous terms.  
- **Postconditions**: Full feedback entries (ratings, comments, timestamps) are displayed in read-only mode.

**Flow of Events**  
1. User selects a specific entry from search results.  
2. System displays full feedback details.

**Exceptions**  
- Feedback entry not found or access denied: system shows error message.


---

## Use Case 6: Upload Documents

### Use Case 6.1: Import Legacy Allocation Data

**Actor:**  
Admin

**Brief Description:**  
An administrator uploads past TA allocation data using a CSV file and maps the file's fields to the system's internal structure.

**Preconditions:**  
- The admin is logged into the system.  
- A properly formatted CSV file is available.

**Postconditions:**  
- Legacy allocation data is imported into the system.  
- A confirmation message is displayed.  
- Any errors are logged and displayed to the admin.

**Main Success Scenario (Flow of Events):**
1. The admin navigates to the "Import Legacy Data" page.  
2. The admin selects and uploads a CSV file.  
3. The system reads the file and prompts the admin to map the CSV fields to system fields.  
4. The admin maps the required fields (e.g., Course ID, TA Name, Term).  
5. The admin confirms the field mappings.  
6. The system validates the data.  
7. The system imports valid entries and displays a summary of imported and failed rows.  
8. The system logs the import in the audit trail.

**Alternative Scenarios:**

- *Invalid File Format:*  
  The system displays an error message and cancels the upload if the file is not a valid CSV.

- *Field Mapping Missing Required Fields:*  
  The system blocks submission and displays a warning until required fields are mapped.

- *Data Validation Errors:*  
  Invalid or incomplete rows are skipped, and the system shows an error report.

**Notes:**  
- Field mapping (Use Case 6.1.1) must be completed before importing.  
- Admin can retry failed records later.

---

### Use Case 6.2: Export Application/Feedback Data

**Actor:**  
Admin

**Brief Description:**  
An administrator exports application or feedback data in CSV or PDF format.

**Preconditions:**  
- The admin is logged into the system.  
- Data to export exists.

**Postconditions:**  
- The file is downloaded in the selected format.  
- The export action is logged.

**Main Success Scenario (Flow of Events):**
1. The admin navigates to the export section.  
2. The admin selects the data type (application or feedback).  
3. The admin applies optional filters.  
4. The admin chooses the format (CSV or PDF).  
5. The admin confirms the export.  
6. The system generates the file.  
7. The admin downloads the file.

**Alternative Scenarios:**

- *No Data Found:*  
  The system informs the admin and cancels the export.

- *Export Failure:*  
  The system displays an error and logs the failure.

**Notes:**  
- PDF is for presentation; CSV is for processing.  
- Large datasets may take more time.

---

### Use Case 6.3: Configure Global Settings

**Actor:**  
Admin

**Brief Description:**  
The admin updates global settings like deadlines, term dates, and policies.

**Preconditions:**  
- The admin is logged in.  
- Global settings exist in the system.

**Postconditions:**  
- Settings are saved and applied.  
- The change is logged.

**Main Success Scenario (Flow of Events):**
1. The admin opens the global settings page.  
2. The admin modifies values (e.g., deadlines, term start).  
3. The admin reviews and confirms changes.  
4. The system saves updates.  
5. The system confirms the changes.

**Alternative Scenarios:**

- *Invalid Input:*  
  The system highlights issues and blocks submission.

- *Settings Conflict:*  
  The system warns the admin if changes conflict with existing data.

**Notes:**  
- Changes may affect user workflows.  
- Notify users of important updates.

---

### Use Case 6.4: Manage User Roles/Permissions

**Actor:**  
Admin

**Brief Description:**  
An admin changes user roles and permissions to manage access levels.

**Preconditions:**  
- The admin is logged in.  
- Target user exists.

**Postconditions:**  
- Role/permissions are updated.  
- Action is recorded in the audit log.

**Main Success Scenario (Flow of Events):**
1. The admin goes to the user management section.  
2. The admin searches for a user.  
3. The current roles/permissions are displayed.  
4. The admin modifies the user’s role or permissions.  
5. The admin confirms the changes.  
6. The system updates the user record.

**Alternative Scenarios:**

- *Unauthorized Change Attempt:*  
  The system blocks the action and shows a warning.

- *Nonexistent User:*  
  The system shows a “User not found” message.

**Notes:**  
- Changes take effect immediately.  
- Roles include Admin, Professor, TA, Reviewer, etc.

---

### Use Case 6.5: View Audit Trail

**Actor:**  
Admin

**Brief Description:**  
The admin reviews logs of system actions for security and accountability.

**Preconditions:**  
- The admin is logged in.  
- Audit logging is active.

**Postconditions:**  
- Logs are displayed or exported.  
- No system state is changed.

**Main Success Scenario (Flow of Events):**
1. The admin navigates to the audit trail section.  
2. The admin applies filters (e.g., user, date, action).  
3. Logs are shown based on the filters.  
4. The admin reviews or exports the logs.

**Alternative Scenarios:**

- *No Logs Found:*  
  The system shows a message for no results.

- *Export Failure:*  
  The system displays an error and allows retry.

**Notes:**  
- Actions logged include login, updates, deletions, role changes.  
- Supports audits and transparency.

---
## 7. Analytics

### Use Case 7.1: View Dashboard

**Actor:**  
Admin

**Brief Description:**  
An administrator views the analytics dashboard to monitor key statistics and trends, such as allocation performance, feedback scores, and application rates.

**Preconditions:**  
- The admin is logged into the system.  
- Analytics data is available and up to date.

**Postconditions:**  
- The dashboard is displayed with current data visualizations.  
- No data is altered.

**Main Success Scenario (Flow of Events):**
1. The admin navigates to the analytics section.  
2. The system loads the dashboard with real-time data.  
3. The admin views visualizations like charts, graphs, and key metrics.  
4. The admin can filter or drill down into specific data (e.g., by term or department).  
5. The system updates the dashboard based on filters.

**Alternative Scenarios:**

- *No Data Available:*  
  The system displays a message indicating no analytics data exists yet.

- *Dashboard Load Error:*  
  The system displays an error message and logs the issue.

**Notes:**  
- Charts may include application volume, feedback ratings, allocation fulfillment rates, etc.  
- Real-time updates depend on backend data sync.

---

### Use Case 7.2: Download Analytics Data

**Actor:**  
Admin

**Brief Description:**  
An administrator downloads analytics data in CSV or PDF format for reporting or archival purposes.

**Preconditions:**  
- The admin is logged into the system.  
- Analytics data is available.

**Postconditions:**  
- A CSV or PDF file is downloaded.  
- The download action is logged.

**Main Success Scenario (Flow of Events):**
1. The admin opens the analytics download section.  
2. The admin selects the data type or report category.  
3. The admin chooses the file format (CSV or PDF).  
4. The admin confirms the download.  
5. The system generates and delivers the file.

**Alternative Scenarios:**

- *Export Failure:*  
  The system displays an error message and provides a retry option.

- *No Data Found for Selected Range:*  
  The system informs the admin and cancels the download.

**Notes:**  
- CSV is ideal for further analysis; PDF is suitable for sharing with stakeholders.  
- Export includes filters applied to the dashboard.
---

## 8. Notifications

### Use Case 8.1: Update Notification Preferences

**Actors:**  
TA, Instructor

**Brief Description:**  
TAs and Instructors update their notification settings to control how and when they receive system alerts and emails.

**Preconditions:**  
- The user (TA or Instructor) is logged into the system.  
- Notification preferences are available for editing.

**Postconditions:**  
- Preferences are saved and applied.  
- System uses updated preferences for future notifications.

**Main Success Scenario (Flow of Events):**
1. The user navigates to the notification settings page.  
2. The system displays current preferences.  
3. The user modifies notification types, frequency, and channels (e.g., email, in-app).  
4. The user saves the changes.  
5. The system confirms the update.

**Alternative Scenarios:**

- *Settings Not Saved:*  
  The system displays an error and retains previous preferences.

- *Invalid Input:*  
  The system highlights issues (e.g., unsupported email format).

**Notes:**  
- Preferences can be adjusted per event type (e.g., allocation, feedback).

---

### Use Case 8.2: Receive Automated Deadline Emails

**Actor:**  
System (Automated action)

**Brief Description:**  
The system sends email reminders to users about upcoming deadlines such as application submissions or feedback due dates.

**Preconditions:**  
- The deadline is configured in the system.  
- Users have valid email addresses.  
- Email service is functional.

**Postconditions:**  
- Emails are delivered to appropriate users.  
- Logs are updated with send status.

**Main Success Scenario (Flow of Events):**
1. The system checks upcoming deadlines on a scheduled basis.  
2. The system identifies relevant users.  
3. The system generates reminder content.  
4. The system sends out the email reminders.  
5. Delivery status is logged.

**Alternative Scenarios:**

- *Email Delivery Failure:*  
  The system logs the failure and retries later.

- *User Opted Out:*  
  The system skips users who have disabled email reminders.

**Notes:**  
- Emails include key information and deadlines.  
- Can be customized by admin.

---

### Use Case 8.3: Allocation/Feedback Notifications

**Actor:**  
System

**Brief Description:**  
The system sends real-time notifications to users regarding TA allocations or feedback updates.

**Preconditions:**  
- A triggering event occurs (e.g., feedback posted, TA assigned).  
- Notifications are enabled for the user.

**Postconditions:**  
- The user receives a notification (in-app and/or email).  
- Notification is logged and marked as unread.

**Main Success Scenario (Flow of Events):**
1. A feedback or allocation event occurs.  
2. The system identifies the affected user.  
3. The system creates a notification entry.  
4. The user receives the alert via preferred channels.

**Alternative Scenarios:**

- *User Has Disabled Notifications:*  
  The system skips the notification.

- *Notification Delivery Failure:*  
  The system retries or logs failure.

**Notes:**  
- Users can view a history of notifications in their dashboard.  
- Admins can configure notification templates.


---

## 9. View Smart TA Suggestions
## Use Case 9: View Smart TA Suggestions

**Actor:**  
Instructor

**Brief Description:**  
The system recommends TAs to the instructor based on historical performance, relevant skills, and availability.

**Preconditions:**  
- The instructor is logged into the system.  
- TA application and performance data are available.  
- The system's suggestion algorithm is enabled and trained.

**Postconditions:**  
- The instructor sees a ranked list of recommended TAs.  
- No allocation is made until the instructor takes further action.

**Main Success Scenario (Flow of Events):**
1. The instructor navigates to the TA suggestion section.  
2. The system fetches relevant course and TA data.  
3. The system analyzes TA applications, history, and skillsets.  
4. A ranked list of recommended TAs is displayed to the instructor.  
5. The instructor reviews and may select candidates for allocation.

**Alternative Scenarios:**

- *Insufficient Data:*  
  The system displays a message that suggestions are not available due to missing data.

- *Algorithm Failure:*  
  The system displays an error message and logs the issue.

**Notes:**  
- Suggestions may include justifications (e.g., “TA previously performed well in this course”).  
- Instructors can override or ignore recommendations.


---

## 10. Save Allocation Templates

**Actor:**  
TA Scheduler

**Brief Description:**  
The TA Scheduler saves course-to-TA assignment configurations as templates for reuse in future terms or similar courses.

**Preconditions:**  
- The TA Scheduler is logged into the system.  
- An allocation has been completed or is in progress.

**Postconditions:**  
- A template is saved and available for future allocation periods.

**Main Success Scenario (Flow of Events):**
1. The TA Scheduler navigates to the current allocation view.  
2. The Scheduler selects the option to save as a template.  
3. The system prompts for a template name and optional notes.  
4. The Scheduler confirms and saves the template.  
5. The system stores the template in a reusable format.

**Alternative Scenarios:**

- *Template Name Conflict:*  
  The system prompts the user to choose a unique name.

- *Save Failure:*  
  The system shows an error message and logs the issue.

**Notes:**  
- Templates can include TA-course mappings, assigned hours, and preferences.  
- Useful for recurring course structures or similar semester planning.

