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

### 4.1 View Openings
- **Actor**: TA  
- **Description**: See available courses.  

### 4.2 Apply to Openings
- **Actor**: TA  
- **Description**: Submit application.  
Includes:
- **4.2.1 Withdraw Application**
- **4.2.2 View Application Status**

---

## Use Case 5: Edit Profile

### 5.1 Fill Out End-of-Term Forms
- **Actor**: Instructor  
- **Description**: Provide structured TA feedback.  

### 5.2 Submit Ratings
- **Actor**: Instructor  
- **Description**: Assign numerical rating.  

### 5.3 Make Comments
- **Description**: Qualitative feedback.  

### 5.4 Search Past Feedback
- **Includes**:
  - **5.4.1 View Past Feedback**


---

## Use Case 6: Upload Documents

### 6.1 Import Legacy Allocation Data
- **Actor**: Admin  
- **Description**: Upload past allocations via CSV.  
- **Includes**: 6.1.1 Map CSV Fields  

### 6.2 Export Application/Feedback Data
- **Formats**: CSV, PDF  

### 6.3 Configure Global Settings
- **Actor**: Admin  
- **Description**: Set deadlines, policies.

### 6.4 Manage User Roles/Permissions
- **Actor**: Admin  
- **Description**: Grant/restrict access.

### 6.5 View Audit Trail
- **Actor**: Admin  
- **Description**: Track user actions.

---

## 7. Analytics

### 7.1 View Dashboard
- **Actor**: Admin  
- **Description**: View key stats and trends.

### 7.2 Download Analytics Data
- **Formats**: CSV, PDF

---

## 8. Notifications

### 8.1 Update Notification Preferences
- **Actors**: TA, Instructor  

### 8.2 Receive Automated Deadline Emails
- **Description**: Email reminders.

### 8.3 Allocation/Feedback Notifications
- **Description**: System alerts.

---

## 9. View Smart TA Suggestions
- **Actor**: Instructor  
- **Description**: System-recommended TAs based on history, skills.

---

## 10. Save Allocation Templates
- **Actor**: TA Scheduler  
- **Description**: Save course assignments as reusable templates.
