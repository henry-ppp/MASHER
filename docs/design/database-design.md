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
- **How It Fits:** A user can have multiple role rows (e.g., a TA who is also a student or a TA who is temporarily an instructor). The only valid `Role` values are exactly the set {`ADMIN`, `TASCHEDULER`, `INSTRUCTOR`, `STUDENT`, `TA`}.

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
> - Each `courseOfferings` row can be linked to zero or many ``equests Each ``equestslongs to exactly one course offering.

---

### **TAApplications**
- **Purpose:** A student user “applies” to a TA request, uploading a cover letter and awaiting status updates.  
- **Primary Key:** `ApplicationID`  
- **Important Columns:**  
  - `StudentID` (FK -> `USERS.UserID`)  
  - `RequestID` (FK -> `.equestsID`)  
  - `CoverLetter` (text)  
  - `ApplicationStatus` (ENUM: e.g., “PENDING”, “INTERVIEW”, “ACCEPTED”, “REJECTED”)  
  - `ApplicationAppliedAt`, `ApplicationUpdatedAt` (timestamps)

> **Relationship:**  
> - Each ``equestsn be linked to zero or many `TAAplications`.  
> - Each `TAAplications` row belongs to exactly one request.

---

### **TAAllocations**
- **Purpose:** Once an application is approved, a TA is “allocated” to that request. The allocation table records who allocated them and whether any conflict checks passed.  
- **Primary Key:** `AllocationID`  
- **Important Columns:**  
  - `ApplicationID` (FK -> `TAAplications.ApplicationID`)  
  - `AllocatedByID` (FK -> `USERS.UserID`) – which user performed the allocation (TA Scheduler or Admin)  
  - `AllocationCompleteAt` (timestamp)  
  - `HasNoConflict` (boolean) – indicates whether the student’s availability and the course meeting times were checked and found conflict-free

> **Relationship:**  
> - Each `TAAplications` row can map to exactly one `TAAllocations` row (1 : 1).  
> - Each `TAAllocations` row belongs to exactly one application and exactly one user (the allocator).

---

### **Feedback**
- **Purpose:** After the quarter/term, an instructor (or coordinator) can leave feedback on a TA allocation (e.g., “Excellent teaching,” “Tardiness issues,” etc.).  
- **Primary Key:** `FeedbackID`  
- **Important Columns:**  
  - `FeedbackAllocationID` (FK -> `TAAllocations.AllocationID`)  
  - `FeedbackFilledByID` (FK -> `USERS.UserID`) – who wrote the feedback  
  - `FeedbackComments` (text)  
  - `FeedbackRating` (ENUM or text: “POOR” / “FAIR” / “GOOD” / etc.)  
  - `FeedbackCreatedAt` (timestamp)

> **Relationship:**  
> - Each `TAAllocations` row may have zero or one `Feedback` row (the unique constraint on `FeedbackAllocationID` enforces 0..1).  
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
  - `AuditLogTableName` (text) – the table that changed (e.g., “equests `AuditLogOperation` (text) – e.g., “INSERT”, “UPDATE”, “DELETE”  
  - `AuditLogBeforeState` (JSONB) – exactly what the row looked like before the change  
  - `AuditLogAfterState` (JSONB) – exactly what the row looks like after the change  
  - `AuditLogOccurredAt` (timestamp)

> **Usage:** Every time you perform an INSERT, UPDATE, or DELETE on a critical table, a trigger or application logic writes one row here describing the change. This gives you a row-level history for compliance or debugging.

---
Below is an overview of the entire schema—why each table exists, how its fields are organized, and how the tables relate to one another. Think of this as a walk-through of the database design, from user accounts on one side all the way to TA allocations and audit logs on the other.

---

## 1. Accounts & Security

### **USERS**
- **Purpose:** Holds every person who can log into the system—professors, TAs, students, coordinators, administrators, etc.
- **Primary Key:** `UserID` (UUID)
- **Important Columns:**  
  - `UserEmail`, `UserPasswordHash` (for authentication)  
  - `UserFirstName`, `UserLastName`, `UserPreferredName` (for display)  
  - `UserPhoneNumber`, `UserAvatar` (profile details)  
  - `UserCreatedAt`, `UserDeletedAt`, `UserUpdatedAt`, `IsVerified` (account lifecycle)

### **ROLES**
- **Purpose:** Implements role-based access control. Each row ties a `UserID` to exactly one role string.
- **Primary Key:** Composite of (`UserID`, `Role`)  
- **How It Fits:** A user can have multiple role rows (e.g., a TA who is also a student or a TA who is temporarily an instructor). The only valid `Role` values are exactly the set {`ADMIN`, `TA_SCHEDULER`, `INSTRUCTOR`, `STUDENT`, `TA`}.

### **notificationPreferences**
- **Purpose:** Lets each user choose which channel (“IN_APP”, “EMAIL”, “SMS”, or “PUSH”) they want notifications delivered through—and whether it’s enabled.
- **Primary Key:** Composite of (`UserID`, `Channel`)  
- **Key Columns:**  
  - `UserID` (foreign key ➔ `USERS.UserID`)  
  - `Channel` (ENUM: “IN_APP” / “EMAIL” / “SMS” / “PUSH”)  
  - `IsEnabled` (boolean)

---

## 2. Messaging & Notifications

### **notifications**
- **Purpose:** Stores every notification that the system sends (e.g., “Your TA request was approved,” “New message in your discussion thread,” etc.).
- **Primary Key:** `NotificationID`  
- **Important Columns:**  
  - `RecipientID` (FK ➔ `USERS.UserID`) – who receives this notice  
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
  - `StudentID` (FK ➔ `USERS.UserID`)  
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

### **COURSE_OFFERINGS**
- **Purpose:** Represents a specific term/section of a course. For example, “COSC 322, Section 01” in “Spring 2025.”  
- **Primary Key:** `CourseOfferingID`  
- **Important Columns:**  
  - `CourseID` (FK ➔ `courses.CourseID`)  
  - `CourseOfferingTermCode` (e.g., “2025S”)  
  - `CourseOfferingSection` (e.g., “01”, “A”, etc.)  
  - `CourseOfferingCredits` (integer)  
  - `CourseOfferingSyllabus` (URL or text field)  
  - `CourseOfferingStartDate`, `CourseOfferingEndDate` (actual calendar dates)  
  - `IsCourseOfferingDeleted`, `CourseOfferingDeletedAt`, `CourseOfferingCreatedAt`, `CourseOfferingUpdatedAt`

> **Relationship:**  
> - Each `courses` row can be linked to zero or many `COURSE_OFFERINGS`.  
> - Each `COURSE_OFFERINGS` row belongs to exactly one course.

---

### **courseInstructors**
- **Purpose:** Assigns one or more instructors (users) to a particular `COURSE_OFFERING`.  
- **Primary Key:** `CourseInstructorID` (or composite of `CourseOfferID + InstructorID`)  
- **Important Columns:**  
  - `CourseOfferID` (FK ➔ `COURSE_OFFERINGS.CourseOfferingID`)  
  - `InstructorID` (FK ➔ `USERS.UserID`)

> **Relationship:**  
> - A single course offering can have zero or many instructor assignments.  
> - A single instructor (user) can teach zero or many offerings.

---

### **courseMeetings**
- **Purpose:** Lists the weekly meeting times for an offering (e.g., “Monday 10:00–11:30,” “Wednesday 10:00–11:30”).  
- **Primary Key:** `CourseMeetingID`  
- **Important Columns:**  
  - `CourseOfferID` (FK ➔ `COURSE_OFFERINGS.CourseOfferingID`)  
  - `Day` (0..6)  
  - `CourseMeetingStartTime`, `CourseMeetingEndTime`

> **Relationship:**  
> - Each `COURSE_OFFERINGS` row can have zero or many `courseMeetings`.  
> - Each `courseMeetings` row belongs to exactly one course offering.

---

## 5. TA Pipeline

This is the “heart” of the TA allocation process: a cascade of tables that track requests, applications, allocations, and feedback.

### ***equestsurpose:** A professor (or TA Scheduler) creates a “request” for TAs to support a given course offering.  
- **Primary Key:** `RequestID`  
- **Important Columns:**  
  - `CourseOfferID` (FK ➔ `COURSE_OFFERINGS.CourseOfferingID`)  
  - `RequestByID` (FK ➔ `USERS.UserID`) – who requested it (an instructor or TA Scheduler)  
  - `RequestStatus` (ENUM: e.g., “DRAFT”, “SUBMITTED”, “APPROVED”, etc.)  
  - `NumberOfTA` (how many TAs are needed)  
  - `TotalHours` (total TA hours for the term)  
  - `RequiredSkills` (text array or comma‐separated string)  
  - `RequestCreatedAt`, `RequestDeletedAt`, `RequestUpdatedAt`, `IsRequestDeleted` (soft delete/timestamps)

> **Relationship:**  
> - Each `COURSE_OFFERINGS` row can be linked to zero or many ``equests Each ``equestslongs to exactly one course offering.

---

### **TAAplications**
- **Purpose:** A student user “applies” to a TA request, uploading a cover letter and awaiting status updates.  
- **Primary Key:** `ApplicationID`  
- **Important Columns:**  
  - `StudentID` (FK ➔ `USERS.UserID`)  
  - `RequestID` (FK ➔ `.equestsID`)  
  - `CoverLetter` (text)  
  - `ApplicationStatus` (ENUM: e.g., “PENDING”, “INTERVIEW”, “ACCEPTED”, “REJECTED”)  
  - `ApplicationAppliedAt`, `ApplicationUpdatedAt` (timestamps)

> **Relationship:**  
> - Each ``equestsn be linked to zero or many `TAAplications`.  
> - Each `TAAplications` row belongs to exactly one request.

---

### **TAAllocations**
- **Purpose:** Once an application is approved, a TA is “allocated” to that request. The allocation table records who allocated them and whether any conflict checks passed.  
- **Primary Key:** `AllocationID`  
- **Important Columns:**  
  - `ApplicationID` (FK ➔ `TAAplications.ApplicationID`)  
  - `AllocatedByID` (FK ➔ `USERS.UserID`) – which user performed the allocation (TA Scheduler or Admin)  
  - `AllocationCompleteAt` (timestamp)  
  - `HasNoConflict` (boolean) – indicates whether the student’s availability and the course meeting times were checked and found conflict-free

> **Relationship:**  
> - Each `TAAplications` row can map to exactly one `TAAllocations` row (1 : 1).  
> - Each `TAAllocations` row belongs to exactly one application and exactly one user (the allocator).

---

### **feedback**
- **Purpose:** After the quarter/term, an instructor (or coordinator) can leave feedback on a TA allocation (e.g., “Excellent teaching,” “Tardiness issues,” etc.).  
- **Primary Key:** `FeedbackID`  
- **Important Columns:**  
  - `FeedbackAllocationID` (FK ➔ `TAAllocations.AllocationID`)  
  - `FeedbackFilledByID` (FK ➔ `USERS.UserID`) – who wrote the feedback  
  - `FeedbackComments` (text)  
  - `FeedbackRating` (ENUM or text: “POOR” / “FAIR” / “GOOD” / etc.)  
  - `FeedbackCreatedAt` (timestamp)

> **Relationship:**  
> - Each `TAAllocations` row may have zero or one `feedback` row (the unique constraint on `FeedbackAllocationID` enforces 0..1).  
> - Each `feedback` row belongs to exactly one allocation and one user (the feedback author).

---

## 6. TA Schedulers & Terms

### **taSchedulerTerms**
- **Purpose:** Identifies which user(s) act as “TA Scheduler” for specific academic terms. (For instance, a single user might be the TA Scheduler for Spring 2025, another for Fall 2025, etc.)  
- **Primary Key:** Composite of (`TermCode`, `TASchedulerID`)  
- **Important Columns:**  
  - `TermCode` (e.g., “2025S”)  
  - `TASchedulerID` (FK ➔ `USERS.UserID`)

> **Relationship:**  
> - Each `USERS` row can have zero or many term assignments.  
> - Each `taSchedulerTerms` row belongs to exactly one user.

---

## 7. Documents & Audit

### **DOCUMENTS**
- **Purpose:** Stores metadata about files (e.g., PDFs, CSVs) that users upload—these could be TA application attachments, course syllabi, or any official document.  
- **Primary Key:** `DocumentID`  
- **Important Columns:**  
  - `UploadedByID` (FK ➔ `USERS.UserID`) – who uploaded it  
  - `DocumentName`, `DocumentSize`, `DocumentVersion` (versioning)  
  - `IsCurrentDocument` (boolean) – only one version is considered “current” for a given entity  
  - `DocumentUploadedAt` (timestamp)

> **Note:** The `DOCUMENTS` table can be linked (in application logic) to other entities—e.g., TA applications, course offerings, or notifications—by storing the “related entity” and “entity ID” in separate columns (though in the Mermaid code above, we only captured the uploader and file metadata).

---

### **auditLogs**
- **Purpose:** Captures every “write” operation performed on any table you wish to track for compliance: who changed what row in which table, plus a snapshot of the old and new state.  
- **Primary Key:** `AuditLogID` (often a BIGSERIAL or UUID)  
- **Important Columns:**  
  - `AuditLogActorID` (FK ➔ `USERS.UserID`) – who performed the action  
  - `AuditLogTableName` (text) – the table that changed (e.g., “equests `AuditLogOperation` (text) – e.g., “INSERT”, “UPDATE”, “DELETE”  
  - `AuditLogBeforeState` (JSONB) – exactly what the row looked like before the change  
  - `AuditLogAfterState` (JSONB) – exactly what the row looks like after the change  
  - `AuditLogOccurredAt` (timestamp)

> **Usage:** Every time you perform an INSERT, UPDATE, or DELETE on a critical table, a trigger or application logic writes one row here describing the change. This gives you a row-level history for compliance or debugging.

---

## 8. How They All Fit Together

1. **Account Lifecycle:**  
   - A new user registers -> a row is created in **USERS**, storing their email, password hash, and “created” timestamp.  
   - The system assigns at least one role (row in **ROLES**, e.g., “STUDENT” or “TASCHEDULER”).  
   - The user sets their notification preferences in **notificationPreferences**.  

2. **Notifications & Messaging:**  
   - Whenever something noteworthy happens (e.g., “Your TA request was approved,” “You have a new message”), the application creates a row in **notifications** with a `RecipientID`.  
   - The user sees that in the in-app UI or receives an email/SMS—depending on their row in **notificationPreferences**.  

3. **Availability Blocks:**  
   - A student (role = “STUDENT”) adds one or more time blocks in **availabilityBlocks** that indicate when they can serve as a TA.  

4. **Course Catalog / Offerings / Meetings / Instructors:**  
   - The department defines a new entry in **courses** (“COSC 499”).  
   - For Spring 2025, they create a row in **courseOfferings** linking back to that course.  
   - They then link one or more instructors (users with role = “INSTRUCTOR”) in **courseInstructors**.  
   - They specify weekly meeting times in **courseMeetings** (e.g., Monday 10–11:50 AM, Wednesday 10–11:50 AM).  

5. **TA Request -> Application -> Allocation -> Feedback Flow:**  
   1. An instructor or TA Scheduler creates a **TARequests** row: “I need 3 TAs for COSC 499 Section 01.”  
   2. Students browse open requests and insert rows in **TAAplications**, uploading cover letters.  
   3. The TA Scheduler reviews applications, and once one is accepted, a single row is created in **TAAllocations** (1 : 1 with **TAAplications**). The scheduler’s `UserID` is stored in `AllocatedByID`, and `HasNoConflict` is set after checking the student’s availability blocks against the course meeting times.  
   4. After the term ends, the instructor (or TA Scheduler) leaves feedback by inserting a row in **feedback**, keyed off the `AllocationID`. That row stores comments, rating, and who wrote it.

6. **TA Schedulers Across Terms:**  
   - If a user’s role in **roles** includes `TA_SCHEDULER`, then that same user is entered into **taSchedulerTerms** for each term they serve. This allows the system to know which user to notify or which user can approve TA allocations for “2025S” vs. “2025F,” etc.

7. **Documents & Audit Trail:**  
   - Whenever anyone (instructor, student, scheduler) uploads a file—whether it’s a PDF syllabus, a CSV of applicant data, or a letter—the system writes a row in **documents**.  
   - A row in **auditLogs** is created for every INSERT/UPDATE/DELETE on a tracked table (for instance, when a TA request changes from “DRAFT” to “SUBMITTED,” or when a TA allocation’s `HasNoConflict` toggles to true). This captures `BeforeState` and `AfterState` so you can reconstruct exactly what changed and when.

---

## 9. Why This Design Works

1. **Separation of Concerns:**  
   - Every “thing” in the app (user accounts, courses, requests, allocations, etc.) has its own table with only the columns it needs.  
   - No table is overloaded with hundreds of unrelated columns.

2. **Auditability & Soft Deletes:**  
   - Most tables include “deleted” flags and “deleted_at” timestamps so that nothing is ever truly lost—just hidden.  
   - The **auditLogs** table ensures that every destructive or modifying action is recorded.

3. **Role‐Based Flexibility:**  
   - The **roles** table is many-to-one with `USERS`, meaning a single person can be a “TA” for one offering and an “INSTRUCTOR” for another.  
   - The **taSchedulerTerms** table gives you explicit per-term appointment logic, so you can pass “Is this user allowed to allocate TAs for Spring 2025?” without checking free-text fields.

4. **TA Pipeline Consistency:**  
   - The 1 : 1 relationship between **TAAplications** and **TAAllocations** guarantees that no application can be allocated more than once and no allocation exists without a valid application.  
   - The 0..1 relationship between **TAAllocations** and **feedback** means you can store feedback only after an allocation—and at most one feedback item per allocation.

5. **Notification Preferences Drive Communication:**  
   - The **notifications** table holds every message that *could* be sent.  
   - Before actually sending an email, SMS, or push, the application logic checks **notificationPreferences** to see if that channel is enabled for the user. Otherwise, it either stores it in-app or bounces.

6. **Availability Matching:**  
   - A student’s `availabilityBlocks` can be compared against all `courseMeetings` for an offering to compute `HasNoConflict` in **TAAllocations**.  
   - This separation allows you to adjust availability or meeting times independently.

---

### In Practice

- **When a student logs in** they have a row in `USERS`. If they have `Role = “STUDENT”` in **roles**, the front end shows them open TA requests; if they have `Role = “TA”` it shows them their current TA allocations, etc.  
- **When an instructor logs in** (role = “INSTRUCTOR”), they see courses they teach (joining `USERS -> courseInstructors -> COURSE_OFFERINGS -> courses`).  
- **When a TA Scheduler logs in** (role = “TA_SCHEDULER”) and checks “Spring 2025” (in **taSchedulerTerms**), the UI shows all TA requests for that term, plus all pending applications.  
- **If a course meeting time changes**, that change is written into **courseMeetings** and audited in **auditLogs**. The TA Scheduler’s next allocation run will fail for any existing allocation that now conflicts (because their `HasNoConflict` is recomputed).  
- **Whenever any important row changes** (TA request status, application status, allocation confirmation, or feedback rating), a corresponding **notifications** entry is created, and then—depending on the user’s settings in **notificationPreferences**—an email, SMS, push, or in-app alert is dispatched.

---

## 10. Summary

Because each table has a clear primary key and references exactly one or two foreign keys, all of the relationships are enforced by the database. Cardinalities (1->0..N or 1->1 or 1->0..1) ensure that:

- A user can have many roles, but each role row points to exactly one user.  
- A TA application cannot exist without a request, and an allocation cannot exist without an application.  
- Feedback can only be written for an allocation that already exists.  
- Course offerings cannot exist without linking to an existing course.  

In effect, the design provides:

- **Rigorous data integrity** (FK constraints everywhere)  
- **Simple, predictable joins** (using single GUID columns)  
- **Flexibility to grow** (add new roles, new notification channels, or new TA workflow states)  
- **Auditability** (snapshots of “before” and “after” in `auditLogs`)  
