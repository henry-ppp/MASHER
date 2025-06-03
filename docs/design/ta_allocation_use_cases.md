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

## Use Case 1: Register Account

- **Actor**: User  
- **Description**: User provides email and password to create a new account.  
- **Preconditions**: User is not already registered.  
- **Postconditions**: Account is created; verification email is sent.  
- **Flow**:  
  1. Navigate to registration page.  
  2. Enter email and password.  
  3. Submit form.  
  4. Receive confirmation email.  
- **Exceptions**:  
  - Email already in use.  
  - Password does not meet complexity requirements.

---

## Use Case 2: Verify Email

- **Actor**: User  
- **Description**: User confirms email by clicking a link.  
- **Preconditions**: User is registered but not verified.  
- **Postconditions**: Email is marked as verified.  
- **Flow**:  
  1. User opens their email.  
  2. Clicks on the verification link.  
  3. System confirms and marks the email as verified.  
- **Exceptions**:  
  - Verification link expired.  
  - Invalid or already used link.

---

## Use Case 3: Login

- **Actor**: User  
- **Description**: Authenticated login using email and password.  
- **Preconditions**: Account exists and email is verified.  
- **Postconditions**: User session is initiated.  
- **Flow**:  
  1. Navigate to login page.  
  2. Enter credentials.  
  3. Submit form.  
  4. System authenticates and redirects to dashboard.  
- **Exceptions**:  
  - Incorrect email or password.  
  - Account is not verified.  
  - Account is locked due to too many failed attempts.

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