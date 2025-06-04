# TA Management System — Database Design

---

![ER Diagram](../images/Database_Design.png)

---

## 1. Accounts

### **Users**
- **Purpose:** Holds every person who can log into the system—professors, TAs, students, coordinators, administrators, etc.
- **Primary Key:** `UserID` (UUID)
- **Important Columns:**  
  - `UserEmail`, `UserPasswordHash` (for authentication)  
  - `UserFirstName`, `UserLastName`, `UserPreferredName` (for display)  
  - `UserPhoneNumber`, `UserAvatar` (profile details)  
  - `UserCreatedAt`, `UserDeletedAt`, `UserUpdatedAt`, `IsVerified` (account lifecycle)

### **roles**
- **Purpose:** Implements role-based access control. Each row ties a `UserID` to exactly one role string.
- **Primary Key:** Composite of (`UserID`, `Role`)  
- **How It Fits:** A user can have multiple role rows (e.g., a TA who is also a student or a TA who is temporarily an instructor). The only valid `Role` values are exactly the set {`ADMIN`, `TA_SCHEDULER`, `INSTRUCTOR`, `STUDENT`, `TA`}.

### **notificationPreferences**
- **Purpose:** Lets each user choose which channel (“IN_APP”, “EMAIL”, “SMS”, or “PUSH”) they want notifications delivered through—and whether it’s enabled.
- **Primary Key:** Composite of (`UserID`, `Channel`)  
- **Key Columns:**  
  - `UserID` (foreign key -> `USERS.UserID`)  
  - `Channel` (ENUM: “IN_APP” / “EMAIL” / “SMS” / “PUSH”)  
  - `IsEnabled` (boolean)

---

## 2. Messaging & Notifications

### **notifications**
- **Purpose:** Stores every notification that the system sends (e.g., “Your TA request was approved,” “New message in your discussion thread,” etc.).
- **Primary Key:** `NotificationID`  
- **Important Columns:**  
  - `RecipientID` (FK -> `USERS.UserID`) – who receives this notice  
  - `Channel` (same ENUM as in preferences)  
  - `Title`, `Body`, `NotificationCreatedAt`, `IsRead`  

> **Relationship:**  
> - Each `USERS` row can be linked to zero or more `notifications` (via `RecipientID`).  
> - Conversely, each `notifications` row belongs to exactly one `USERS` record.

---

## 3. Availability Scheduling

### **availabilityBlocks**
- **Purpose:** Allows a student (or any “student‐role” user) to define a weekly “block” of time they are available. The TA Scheduler will use these blocks to match TAs to course meeting times without conflicts.
- **Primary Key:** `AvailabilityBlockID`  
- **Important Columns:**  
  - `StudentID` (FK -> `USERS.UserID`)  
  - `Day` (0 = Sunday … 6 = Saturday, or however you choose to represent weekdays)  
  - `StartTime`, `EndTime` (time‐of‐day values)

> **Relationship:**  
> - Each `USERS` row can have zero or many availability blocks.  
> - Each `availabilityBlocks` row belongs to exactly one user.

---

## 4. Courses & Offerings

### **courses**
- **Purpose:** The “master catalog” of every course the department offers (e.g., “COSC 322,” “ANTH 100,” etc.).  
- **Primary Key:** `CourseID`  
- **Important Columns:**  
  - `CourseCode` (e.g., “COSC322”)  
  - `CourseTitle` (e.g., “Introduction to AI”)  
  - `CourseDescription` (text description)  
  - `IsCourseDeleted`, `CourseDeletedAt`, `CourseCreatedAt`, `CourseUpdatedAt` (soft‐delete and audit timestamps)

### **courseOfferings**
- **Purpose:** Represents a specific term/section of a course. For example, “COSC 322, Section 01” in “Spring 2025.”  
- **Primary Key:** `CourseOfferingID`  
- **Important Columns:**  
  - `CourseID` (FK -> `courses.CourseID`)  
  - `CourseOfferingTermCode` (e.g., “2025S”)  
  - `CourseOfferingSection` (e.g., “01”, “A”, etc.)  
  - `CourseOfferingCredits` (integer)  
  - `CourseOfferingSyllabus` (URL or text field)  
  - `CourseOfferingStartDate`, `CourseOfferingEndDate` (actual calendar dates)  
  - `IsCourseOfferingDeleted`, `CourseOfferingDeletedAt`, `CourseOfferingCreatedAt`, `CourseOfferingUpdatedAt`

> **Relationship:**  
> - Each `courses` row can be linked to zero or many `courseOfferings`.  
> - Each `courseOfferings` row belongs to exactly one course.

---

### **courseInstructors**
- **Purpose:** Assigns one or more instructors (users) to a particular `COURSE_OFFERING`.  
- **Primary Key:** `CourseInstructorID` (or composite of `CourseOfferID + InstructorID`)  
- **Important Columns:**  
  - `CourseOfferID` (FK -> `courseOfferings.CourseOfferingID`)  
  - `InstructorID` (FK -> `USERS.UserID`)

> **Relationship:**  
> - A single course offering can have zero or many instructor assignments.  
> - A single instructor (user) can teach zero or many offerings.

---

### **courseMeetings**
- **Purpose:** Lists the weekly meeting times for an offering (e.g., “Monday 10:00–11:30,” “Wednesday 10:00–11:30”).  
- **Primary Key:** `CourseMeetingID`  
- **Important Columns:**  
  - `CourseOfferID` (FK -> `courseOfferings.CourseOfferingID`)  
  - `Day` (0..6)  
  - `CourseMeetingStartTime`, `CourseMeetingEndTime`

> **Relationship:**  
> - Each `courseOfferings` row can have zero or many `courseMeetings`.  
> - Each `courseMeetings` row belongs to exactly one course offering.

---

## 5. TA Pipeline

This is the “heart” of the TA allocation process: a cascade of tables that track requests, applications, allocations, and feedback.

### **TARequests**
- **Purpose:** A professor (or TA Scheduler) creates a “request” for TAs to support a given course offering.  
- **Primary Key:** `RequestID`  
- **Important Columns:**  
  - `CourseOfferID` (FK -> `courseOfferings.CourseOfferingID`)  
  - `RequestByID` (FK -> `USERS.UserID`) – who requested it (an instructor or TA Scheduler)  
  - `RequestStatus` (ENUM: e.g., “DRAFT”, “SUBMITTED”, “APPROVED”, etc.)  
  - `NumberOfTA` (how many TAs are needed)  
  - `TotalHours` (total TA hours for the term)  
  - `RequiredSkills` (text array or comma‐separated string)  
  - `RequestCreatedAt`, `RequestDeletedAt`, `RequestUpdatedAt`, `IsRequestDeleted` (soft delete/timestamps)

> **Relationship:**  
> - Each `courseOfferings` row can be linked to zero or many `TA_REQUESTS`.  
> - Each `TA_REQUESTS` row belongs to exactly one course offering.

---

### **TAApplications**
- **Purpose:** A student user “applies” to a TA request, uploading a cover letter and awaiting status updates.  
- **Primary Key:** `ApplicationID`  
- **Important Columns:**  
  - `StudentID` (FK -> `USERS.UserID`)  
  - `RequestID` (FK -> `TA_REQUESTS.RequestID`)  
  - `CoverLetter` (text)  
  - `ApplicationStatus` (ENUM: e.g., “PENDING”, “INTERVIEW”, “ACCEPTED”, “REJECTED”)  
  - `ApplicationAppliedAt`, `ApplicationUpdatedAt` (timestamps)

> **Relationship:**  
> - Each `TA_REQUESTS` row can be linked to zero or many `TA_APPLICATIONS`.  
> - Each `TA_APPLICATIONS` row belongs to exactly one request.

---

### **TAAllocations**
- **Purpose:** Once an application is approved, a TA is “allocated” to that request. The allocation table records who allocated them and whether any conflict checks passed.  
- **Primary Key:** `AllocationID`  
- **Important Columns:**  
  - `ApplicationID` (FK -> `TA_APPLICATIONS.ApplicationID`)  
  - `AllocatedByID` (FK -> `USERS.UserID`) – which user performed the allocation (TA Scheduler or Admin)  
  - `AllocationCompleteAt` (timestamp)  
  - `HasNoConflict` (boolean) – indicates whether the student’s availability and the course meeting times were checked and found conflict-free

> **Relationship:**  
> - Each `TA_APPLICATIONS` row can map to exactly one `TA_ALLOCATIONS` row (1 : 1).  
> - Each `TA_ALLOCATIONS` row belongs to exactly one application and exactly one user (the allocator).

---

### **Feedback**
- **Purpose:** After the quarter/term, an instructor (or coordinator) can leave feedback on a TA allocation (e.g., “Excellent teaching,” “Tardiness issues,” etc.).  
- **Primary Key:** `FeedbackID`  
- **Important Columns:**  
  - `FeedbackAllocationID` (FK -> `TA_ALLOCATIONS.AllocationID`)  
  - `FeedbackFilledByID` (FK -> `USERS.UserID`) – who wrote the feedback  
  - `FeedbackComments` (text)  
  - `FeedbackRating` (ENUM or text: “POOR” / “FAIR” / “GOOD” / etc.)  
  - `FeedbackCreatedAt` (timestamp)

> **Relationship:**  
> - Each `TA_ALLOCATIONS` row may have zero or one `Feedback` row (the unique constraint on `FeedbackAllocationID` enforces 0..1).  
> - Each `Feedback` row belongs to exactly one allocation and one user (the feedback author).

---

## 6. TA Schedulers & Terms

### **taSchedhulerTerms**
- **Purpose:** Identifies which user(s) act as “TA Scheduler” for specific academic terms. (For instance, a single user might be the TA Scheduler for Spring 2025, another for Fall 2025, etc.)  
- **Primary Key:** Composite of (`TermCode`, `TASchedulerID`)  
- **Important Columns:**  
  - `TermCode` (e.g., “2025S”)  
  - `taSchedulerID` (FK -> `USERS.UserID`)

> **Relationship:**  
> - Each `USERS` row can have zero or many term assignments.  
> - Each `taSchedhulerTerms` row belongs to exactly one user.

---

## 7. Documents & Audit

### **documents**
- **Purpose:** Stores metadata about files (e.g., PDFs, CSVs) that users upload—these could be TA application attachments, course syllabi, or any official document.  
- **Primary Key:** `DocumentID`  
- **Important Columns:**  
  - `UploadedByID` (FK ➔ `USERS.UserID`) – who uploaded it  
  - `DocumentName`, `DocumentSize`, `DocumentVersion` (versioning)  
  - `IsCurrentDocument` (boolean) – only one version is considered “current” for a given entity  
  - `DocumentUploadedAt` (timestamp)

> **Note:** The `documents` table can be linked (in application logic) to other entities—e.g., TA applications, course offerings, or notifications—by storing the “related entity” and “entity ID” in separate columns (though in the Mermaid code above, we only captured the uploader and file metadata).

---

### **auditLogs**
- **Purpose:** Captures every “write” operation performed on any table you wish to track for compliance: who changed what row in which table, plus a snapshot of the old and new state.  
- **Primary Key:** `AuditLogID` (often a BIGSERIAL or UUID)  
- **Important Columns:**  
  - `AuditLogActorID` (FK ➔ `USERS.UserID`) – who performed the action  
  - `AuditLogTableName` (text) – the table that changed (e.g., “TA_REQUESTS”)  
  - `AuditLogOperation` (text) – e.g., “INSERT”, “UPDATE”, “DELETE”  
  - `AuditLogBeforeState` (JSONB) – exactly what the row looked like before the change  
  - `AuditLogAfterState` (JSONB) – exactly what the row looks like after the change  
  - `AuditLogOccurredAt` (timestamp)

> **Usage:** Every time you perform an INSERT, UPDATE, or DELETE on a critical table, a trigger or application logic writes one row here describing the change. This gives you a row-level history for compliance or debugging.

---
