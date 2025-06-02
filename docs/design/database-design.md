# TA Management System — Database Design

---

![ER Diagram](docs/images/DB_TA.png)

---

## 1  Logical Domains

| Zone                     | Tables                                                                                           | Purpose                                                                                                   |
|--------------------------|---------------------------------------------------------------------------------------------------|-----------------------------------------------------------------------------------------------------------|
| **Identity & Security** | `USERS`, `ROLES`, `NOTIFICATION_PREFERENCES`, `NOTIFICATIONS`, `AVAILABILITY_BLOCKS`               | Core identity, multi-role auth, channel preferences, personal availability                               |
| **Course Catalogue**    | `COURSES`, `COURSE_OFFERINGS`, `COURSE_MEETINGS`, `COURSE_INSTRUCTORS`, `COORDINATOR_TERMS`        |  Course list, term/section offerings, timetables, Coordination assignments               |
| **TA Lifecycle**        | `TA_REQUESTS`, `TA_APPLICATIONS`, `TA_ALLOCATIONS`, `FEEDBACK`                                     | Request → Apply → Allocate → Evaluate workflow                                                            |
| **Shared Utilities**    | `DOCUMENTS`, `AUDIT_LOGS`                                                                         | Versioned attachments, full change history                                                                |

---

## 2  Entity Detail

### 2.1  Identitification & Security

| Entity | PK | Key columns / rules |
|--------|----|--------------------|
| **USERS** | `id` | UBC email regex, soft-delete flags, phone|
| **ROLES** | `(user_id, role)` | `role ∈ role_type` (`ADMIN • COORDINATOR • INSTRUCTOR • STUDENT • TA`) |
| **NOTIFICATION_PREFERENCES** | `(user_id, channel)` | Channels: `IN_APP | EMAIL | SMS | PUSH`; default = enabled |
| **NOTIFICATIONS** | `id` | FK `recipient_id` → `USERS`, `is_read` flag |
| **AVAILABILITY_BLOCKS** | `id` | FK `student_id` → `USERS`; day 0–6; prevents overlaps |

### 2.2  Course

| Entity | PK | Notes |
|--------|----|-------|
| **COURSES** | `id` | `code` unique (`COSC 322`) |
| **COURSE_OFFERINGS** | `id` | Unique (`course_id, term_code, section`); start/end; syllabus |
| **COURSE_MEETINGS** | `id` | Day/time blocks for conflict |
| **COURSE_INSTRUCTORS** | `(offering_id, instructor_id)` | Many-to-many link |
| **COORDINATOR_TERMS** | `(term_code, coordinator_id)` | Grants scoped coordinator view |

### 2.3  TA Lifecycle

| Entity | PK | Constraints |
|--------|----|-------------|
| **TA_REQUESTS** | `id` | Status `DRAFT…CANCELLED`; `number_of_tas > 0`, `total_hours > 0` |
| **TA_APPLICATIONS** | `id` | Unique `(student_id, request_id)`; statuses `PENDING…ASSIGNED` |
| **TA_ALLOCATIONS** | `id` | Unique `application_id`; `no_conflict` must be `TRUE` |
| **FEEDBACK** | `id` | Unique `allocation_id`; rating enum `POOR…EXCELLENT` |

### 2.4  Shared Utilities

| Entity | PK | Highlights |
|--------|----|-----------|
| **DOCUMENTS** | `id` | Polymorphic (`related_entity`, `entity_id`) |
| **AUDIT_LOGS** | `id` (BIGSERIAL) | JSONB snapshots of every INSERT/UPDATE/DELETE on critical tables |

---
## 3  Key Relationships & Cardinalities

Below are the one-to-many and one-to-one relationships that connect every table in the ER diagram.  Where a child table has a foreign-key (FK) column that points to a parent table’s primary key (PK), the parent can have **many** children, but each child refers to **one** parent.  Any unique foreign key indicates a one-to-one pairing.

### 3.1  USERS 

- **USERS → ROLES**  
  - **Cardinality:** 1 USERS row → many ROLES  
  - **FK:** `ROLES.user_id → USERS.id`  
  - **Meaning:** A single user can have multiple roles (e.g., STUDENT + TA).

- **USERS → NOTIFICATION_PREFERENCES**  
  - **Cardinality:** 1 → many  
  - **FK:** `NOTIFICATION_PREFERENCES.user_id → USERS.id`  
  - **Meaning:** Each user can enable/disable multiple channels (IN_APP, EMAIL, SMS, PUSH).

- **USERS → NOTIFICATIONS**  
  - **Cardinality:** 1 → many  
  - **FK:** `NOTIFICATIONS.recipient_id → USERS.id`  
  - **Meaning:** A user can receive many in-app/email/SMS messages.

- **USERS → AVAILABILITY_BLOCKS**  
  - **Cardinality:** 1 → many  
  - **FK:** `AVAILABILITY_BLOCKS.student_id → USERS.id`  
  - **Meaning:** A student/TA declares multiple weekly availability slots.

- **USERS → TA_APPLICATIONS**  
  - **Cardinality:** 1 → many  
  - **FK:** `TA_APPLICATIONS.student_id → USERS.id`  
  - **Meaning:** A user (acting as a student) can apply to multiple TA requests.

- **USERS → TA_ALLOCATIONS**  
  - **Cardinality:** 1 → many  
  - **FK:** `TA_ALLOCATIONS.allocated_by_id → USERS.id`  
  - **Meaning:** A coordinator (user) can allocate many TA applications.

- **USERS → COURSE_INSTRUCTORS**  
  - **Cardinality:** 1 → many  
  - **FK:** `COURSE_INSTRUCTORS.instructor_id → USERS.id`  
  - **Meaning:** An instructor can teach multiple course offerings.

- **USERS → COORDINATOR_TERMS**  
  - **Cardinality:** 1 → many  
  - **FK:** `COORDINATOR_TERMS.coordinator_id → USERS.id`  
  - **Meaning:** A coordinator (user) may oversee multiple academic terms.

- **USERS → DOCUMENTS**  
  - **Cardinality:** 1 → many  
  - **FK:** `DOCUMENTS.uploaded_by_id → USERS.id`  
  - **Meaning:** A user can upload multiple documents (résumés, syllabi, etc.).

- **USERS → FEEDBACK**  
  - **Cardinality:** 1 → many  
  - **FK:** `FEEDBACK.filled_by_id → USERS.id`  
  - **Meaning:** An instructor (user) can submit many feedback entries for TAs.

### 3.2  COURSES & OFFERINGS Hierarchy

- **COURSES → COURSE_OFFERINGS**  
  - **Cardinality:** 1 → many  
  - **FK:** `COURSE_OFFERINGS.course_id → COURSES.id`  
  - **Meaning:** One course (e.g. “COSC 322”) can have many term/section offerings (e.g. “COSC 322-001 2025W1”, “COSC 322-002 2025W1”).

- **COURSE_OFFERINGS → COURSE_MEETINGS**  
  - **Cardinality:** 1 → many  
  - **FK:** `COURSE_MEETINGS.offering_id → COURSE_OFFERINGS.id`  
  - **Meaning:** Each offering may meet on multiple day/time blocks (e.g. Tue 9–11, Thu 9–11).

- **COURSE_OFFERINGS → COURSE_INSTRUCTORS**  
  - **Cardinality:** 1 → many  
  - **FK:** `COURSE_INSTRUCTORS.offering_id → COURSE_OFFERINGS.id`  
  - **Meaning:** One offering can have multiple instructors assigned (in a joint teaching scenario).

- **COURSE_OFFERINGS → TA_REQUESTS**  
  - **Cardinality:** 1 → many  
  - **FK:** `TA_REQUESTS.offering_id → COURSE_OFFERINGS.id`  
  - **Meaning:** An instructor can open multiple TA requests for a single course offering (e.g. one per lab section).

### 3.3  TA Hiring flow

- **TA_REQUESTS → TA_APPLICATIONS**  
  - **Cardinality:** 1 → many  
  - **FK:** `TA_APPLICATIONS.request_id → TA_REQUESTS.id`  
  - **Meaning:** One TA request can gather many student applications.

- **TA_APPLICATIONS → TA_ALLOCATIONS**  
  - **Cardinality:** 1 → 1 (optional)  
  - **FK:** `TA_ALLOCATIONS.application_id → TA_APPLICATIONS.id`  
  - **Meaning:** At most one allocation can be created per application, forming a one-to-one relationship once the application is accepted.

- **TA_ALLOCATIONS → FEEDBACK**  
  - **Cardinality:** 1 → 0..1  
  - **FK:** `FEEDBACK.allocation_id → TA_ALLOCATIONS.id`  
  - **Meaning:** Once a TA is allocated for a term, the instructor may (exactly once) submit feedback—hence feedback is optional (0..1).

## 3.4 Summary

| Parent Table         | Child Table             | Relationship  | Notes                                            |
|----------------------|-------------------------|---------------|--------------------------------------------------|
| **USERS**            | `ROLES`                 | 1 → many      | A user can hold multiple roles.                  |
| **USERS**            | `NOTIFICATION_PREFERENCES` | 1 → many  | A user can set preferences for each channel.     |
| **USERS**            | `NOTIFICATIONS`         | 1 → many      | A user can receive many notifications.           |
| **USERS**            | `AVAILABILITY_BLOCKS`   | 1 → many      | A user can declare many availability slots.      |
| **USERS**            | `TA_APPLICATIONS`       | 1 → many      | A user (student) can apply to many requests.     |
| **USERS**            | `TA_ALLOCATIONS`        | 1 → many      | A user (coordinator) can allocate many TAs.      |
| **USERS**            | `COURSE_INSTRUCTORS`    | 1 → many      | A user (instructor) can teach many offerings.    |
| **USERS**            | `COORDINATOR_TERMS`     | 1 → many      | A user (coordinator) can manage multiple terms.  |
| **USERS**            | `DOCUMENTS`             | 1 → many      | A user can upload many files.                    |
| **USERS**            | `FEEDBACK`              | 1 → many      | A user (instructor) can submit many feedbacks.   |
| **COURSES**          | `COURSE_OFFERINGS`      | 1 → many      | A course can have many term/section offerings.   |
| **COURSE_OFFERINGS** | `COURSE_MEETINGS`       | 1 → many      | An offering can meet on multiple day/time slots. |
| **COURSE_OFFERINGS** | `COURSE_INSTRUCTORS`    | 1 → many      | An offering can have multiple instructors.       |
| **COURSE_OFFERINGS** | `TA_REQUESTS`           | 1 → many      | An offering can produce many TA requests.        |
| **TA_REQUESTS**      | `TA_APPLICATIONS`       | 1 → many      | A single TA request can receive many applications. |
| **TA_APPLICATIONS**  | `TA_ALLOCATIONS`        | 1 → 1         | At most one allocation per application (optional). |
| **TA_ALLOCATIONS**   | `FEEDBACK`              | 1 → 0..1      | Each allocation may receive exactly one feedback. |

---

## 4  Rules

| Rule | Enforcement |
|------|-------------|
| UBC email only | `CHECK (ubc_email)` |
| No duplicate roles | Composite PK `ROLES` |
| Single “current” doc version | Partial UQ in `DOCUMENTS` |
| One application per student per request | UQ in `TA_APPLICATIONS` |
| Audited changes | `log_audit()` trigger on 8 tables |

---

## 5  Performance 

| Table | Index | Why |
|-------|-------|-----|
| `USERS` | `idx_users_active` (`is_deleted = FALSE`) | Fast lookups, ignore tombstones |
| `TA_REQUESTS` | `idx_ta_req_active` on `status` | Instructor dashboards |
| `TA_APPLICATIONS` | `idx_ta_app_status` | Coordinator filters |
| `NOTIFICATIONS` | `(recipient_id, is_read)` | Unread badge count |

---

## 6  Lifecycle Walk-through

| Step | Tables |
|------|--------|
| Register user | `USERS`, default `NOTIFICATION_PREFERENCES` |
| Post TA request | `TA_REQUESTS` |
| Apply | `TA_APPLICATIONS` |
| Allocate | `TA_ALLOCATIONS` (+ add `TA` role) |
| Send notifications | `NOTIFICATIONS` |
| Upload syllabus / résumé | `DOCUMENTS` |
| Write feedback | `FEEDBACK` |
| Any change | `AUDIT_LOGS` row |

---

## 8  Enum Definitions

```sql
CREATE TYPE role_type           AS ENUM ('ADMIN','COORDINATOR',
                                         'INSTRUCTOR','STUDENT','TA');
CREATE TYPE app_status_type     AS ENUM ('PENDING','INTERVIEW',
                                         'ASSIGNED','DECLINED');
CREATE TYPE request_status_type AS ENUM ('DRAFT','SUBMITTED',
                                         'PARTIALLY_FILLED','FILLED','CANCELLED');
CREATE TYPE feedback_scale_type AS ENUM ('POOR','FAIR',
                                         'GOOD','VERY_GOOD','EXCELLENT');
CREATE TYPE notif_channel_type  AS ENUM ('IN_APP','EMAIL','SMS','PUSH');