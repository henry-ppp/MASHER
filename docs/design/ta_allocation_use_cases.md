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
- **Exceptions**:
  - Invalid credentials.
  - Account not verified.

### 1.3 Manage Profile  
Includes:
- **1.3.1 Request Reset Password**  
- **1.3.2 Reset Password**  
- **1.3.3 Verify Email**  
- **1.3.4 Change Password**  
- **1.3.5 Edit Details**  

### 1.4 Create TA Profile
- **Actor**: TA  
- **Description**: Adds qualifications and preferences.  
- **Preconditions**: Authenticated as TA.  
- **Postconditions**: Profile saved.  
- **Exceptions**: Missing required fields.

---


## 2. TA Registration

### 2.1 Access TA Request Form
- **Actor**: Instructor  
- **Description**: Opens the form for TA request.  
- **Preconditions**: Logged in.  
- **Postconditions**: Form displayed.

Includes:
- **2.1.1 Save TA Request Draft**  
- **2.1.2 Submit TA Request**  
- **2.1.3 Delete TA Request**  
- **2.1.4 Filter/Sort Requests**  
- **2.1.5 View TA Requests**
  - **2.1.5.1 Historical**
  - **2.1.5.2 Current**

### 2.2 Specify Request Form
- **Actor**: Instructor  
- **Description**: Adds TA needs (skills, hours).  
- **Preconditions**: Logged in.  
- **Postconditions**: Request updated.  
- **Exceptions**: Incomplete form.

### 2.3 Upload Documents
- **Actor**: TA  
- **Description**: Uploads résumé and transcripts.  
- **Preconditions**: Authenticated TA.  
- **Postconditions**: Files stored.  
- **Exceptions**: Unsupported file format or size.

---

## 3. TA Allocation

### 3.1 View Assignment Conflicts
- **Actor**: TA Scheduler  
- **Description**: View overlaps in TA schedules.  
- **Postconditions**: Conflicts shown.

### 3.2 TA Assignment
- **Actor**: TA Scheduler  
- **Description**: Assign/remove TAs.  
- **Preconditions**: Course and TA exist.  
- **Postconditions**: Allocation updated.  
- **Exceptions**: TA overbooked.

### 3.3 Place TA Cards on Calendar
- **Description**: Drag-and-drop scheduling.  
- **Postconditions**: Visual calendar updated.

### 3.4 Export Allocations
- **Options**: CSV, PDF  
- **Description**: Export finalized TA schedules.  
- **Postconditions**: File generated.
---

## Use Case 4: Password Management

- **Actors**: Authenticated User / Admin

### 4.1 Request Password Reset

- **Preconditions**: User provides email.  
- **Postconditions**: Email with reset link sent.  
- **Flow**:  
  1. Navigate to "Forgot Password".  
  2. Enter registered email.  
  3. Submit form.  
  4. System sends reset link to email.  
- **Exceptions**:  
  - Email not found.  
  - Mail server error.

### 4.2 Reset Password

- **Preconditions**: Valid reset token.  
- **Postconditions**: Password is changed.  
- **Flow**:  
  1. User clicks link from email.  
  2. Enters and confirms new password.  
  3. Submits new password.  
  4. System updates account password.  
- **Exceptions**:  
  - Token expired or invalid.  
  - New passwords do not match.

### 4.3 Change Password (Authenticated)

- **Preconditions**: User is logged in.  
- **Postconditions**: Password updated.  
- **Flow**:  
  1. Navigate to account settings.  
  2. Enter old and new password.  
  3. Submit form.  
  4. System confirms and saves changes.  
- **Exceptions**:  
  - Old password incorrect.  
  - New password fails validation.

---

## Use Case 5: Edit Profile

- **Actor**: Authenticated User  
- **Description**: Edit name and contact information.  
- **Preconditions**: User is logged in.  
- **Postconditions**: Profile is updated.  
- **Flow**:  
  1. Access profile page.  
  2. Edit details (e.g., name, phone).  
  3. Save changes.  
  4. System validates and updates profile.  
- **Exceptions**:  
  - Invalid format for email/phone.  
  - Server fails to update profile.

---

## Use Case 6: Upload Documents

- **Actor**: Student  
- **Description**: Upload resume, transcripts.  
- **Preconditions**: Logged in.  
- **Postconditions**: Documents stored.  
- **Flow**:  
  1. Navigate to document upload section.  
  2. Select file (CSV).  
  3. Click upload.  
  4. File is validated and stored in user's profile.  
- **Exceptions**:  
  - File exceeds size limit.  
  - Unsupported file format.  
  - Network/server error during upload.

---

## Use Case 7: TA Application Management

- **Actor**: Student  
- **Description**: Manage the full lifecycle of TA applications.  
- **Preconditions**: Student is authenticated.  
- **Postconditions**: Applications are submitted, withdrawn, and tracked.  
- **Flow**:  
  1. View TA position openings.  
  2. Submit application for selected positions.  
  3. View status updates.  
  4. Optionally withdraw application.  
- **Exceptions**:  
  - Application deadline has passed.  
  - Student already applied to the same position.  
  - Server error while submitting application.

---

## Use Case 8: TA Request Management (Instructor)

- **Actor**: Instructor  
- **Description**: Instructors manage TA needs for their courses.  
- **Preconditions**: Instructor is authenticated.  
- **Postconditions**: Requests are created, updated, or removed.  
- **Flow**:  
  1. Access the TA request form.  
  2. Enter the number of TAs, hours, and skills.  
  3. Save as draft or submit.  
  4. View/edit/delete requests.  
  5. Sort/filter by attributes.  
- **Exceptions**:  
  - Required fields left empty.  
  - Invalid number format for hours.  
  - Server fails to save or retrieve request data.

---

## Use Case 9: TA Allocation (Manual & Visual)

- **Actors**: Instructor, TA Coordinator  
- **Description**: Allocate TAs to courses using manual methods or drag-and-drop UI.  
- **Preconditions**: TA applications and instructor requests exist.  
- **Postconditions**: Assignments are finalized and conflicts resolved.  
- **Flow**:  
  1. View conflict alerts.  
  2. Assign or remove TAs.  
  3. Use calendar UI for visual scheduling.  
  4. Export finalized allocations (CSV/PDF).  
- **Exceptions**:  
  - TA already assigned to overlapping courses.  
  - Export fails due to file permission or data mismatch.  
  - Calendar drag-and-drop does not register due to UI bug.

---

## Use Case 10: Feedback Collection

- **Actor**: Instructor  
- **Description**: Provide and manage TA feedback.  
- **Preconditions**: TA has completed a course assignment.  
- **Postconditions**: Feedback data is recorded and available for future reference.  
- **Flow**:  
  1. Fill out end-of-term form.  
  2. Submit ratings and comments.  
  3. Search and view past records.  
- **Exceptions**:  
  - Attempt to submit feedback before course ends.  
  - Incomplete or invalid rating entries.  
  - Failure to retrieve historical records.

---

## Use Case 11: Smart Allocation Tools

- **Actor**: TA Coordinator  
- **Description**: Use system intelligence to optimize TA allocation.  
- **Preconditions**: TA and course data is available.  
- **Postconditions**: Suggestions and templates are saved for future use.  
- **Flow**:  
  1. Access smart suggestions.  
  2. Review automated allocations.  
  3. Save custom templates.  
- **Exceptions**:  
  - Suggestion algorithm fails due to missing input.  
  - Attempt to save incomplete template.  
  - UI fails to render smart recommendation results.