# Project Plan

## 1. Identification Section

- **Project Title**: TA Management System
- **Team Name**: Masher
- **Team Number**: 12
- **Team Members**:  
  Rayman Sarowa (57277535),  
  Enesh Jakhar (84660026),  
  Syed Saad Ali (91863621),  
  Merin Jayeson (48450381),  
  Henry Pak (71114029),  
  Atahar Imtiaz (23243538)
- **Date**: 5/18/2025 - 8/8/2025
- **Client/Sponsor**: Dr. Chad Davis

---

## 2. Project Purpose or Justification (UVP)

#### Brief Summary of the Problem This Project Addresses

The TA Allocation and Management System is a web-based application designed to simplify and improve how TAs are assigned to courses and how their roles are managed. The current system used by the CMPS department is inefficient and lacks the necessary tools to support students, professors, and coordinators effectively. As a result, the allocation process is often frustrating and disorganized.

#### Key Issues with the Current System

- **Lack of Centralization**  
  There is no unified platform for TA coordinators, professors, and students to share or access relevant information. This results in frequent miscommunication and administrative delays.

- **Professor Frustration**  
  Professors struggle to find qualified TAs due to limited visibility into student applications and the absence of historical allocation data.

- **Student Confusion**  
  Students often do not know when or how to apply for TA positions. The process lacks transparency, and there is no clear way to track application status or view available opportunities.

- **Schedule Conflicts**  
  Without visibility into a TA’s course schedule, professors may inadvertently assign them to courses that overlap with their own academic commitments.

- **Lack of Feedback Tools**  
  There is no efficient way to collect, manage, or review TA performance feedback, limiting the department’s ability to improve future allocations.

This project aims to replace the outdated system with a streamlined, transparent, and user-friendly platform that benefits all stakeholders involved in TA allocation and management.

---

## 3. Measurable Project Objectives and Success Criteria

<!-- ### To remove[
The purpose of this project is to design and deliver a fully functional web-based TA Allocation and Management System for the CMPS department at UBCO by Friday, August 15, 2025. The system will streamline the process of assigning teaching assistants to courses, managing applications, and maintaining records for all stakeholders, including TA coordinators, professors, and students.
The system will be considered complete and ready for sign-off when the following measurable success criteria are met:


- Professors can submit TA requests for all active courses.
- TA coordinators can assign TAs and generate downloadable reports.
- Students can create accounts, apply for available TA roles, and view their application status.
- The system supports user authentication and ensures data security.
- All core features—including Admin Mode, schedule conflict detection, and user dashboards—are implemented, tested, and demonstrated.
- The final product is reviewed and approved by the project stakeholder, Dr. Chad Davis.
### ] -->

> **Purpose** — The purpose of this project is to design and deliver a fully functional web-based TA Allocation and Management System for the CMPS department at UBCO by Friday, August 8, 2025. The system will streamline the process of assigning teaching assistants to courses, managing applications, and maintaining records for all stakeholders, including TA coordinators, professors, and students.

The system will be considered complete and ready for sign-off when the following measurable success criteria are met:

## Time-Bound Objective

- **Go-Live Pilot:** **Friday 8 August 2025** – pilot site running.

## Success Criteria (SMART & Achievable)

| #     | Domain                         | SMART Target                                                                                                                                                                                                        | Acceptance Evidence                                                      |
| ----- | ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------ |
| **1** | **Professor Workflows**        | Professors can submit TA requests for **≥ 80 % of Fall 2025 courses** and see them appear in the system within **2 min**.                                                                                           | Live demo + request table vs. course list sample check.                  |
| **2** | **Coordinator Workflows**      | Coordinator can manually assign TAs to **≥ 90 %** of requested slots and export a CSV (≤ 200 courses / 400 TAs) in **≤ 30 s**.<br>Basic conflict alert flags overlapping time slots (> 50 % recall on seeded data). | Recorded allocation demo + timed export; unit test for sample conflicts. |
| **3** | **Student Experience**         | **80 %** of surveyed students can create an account, apply to a posting, and view status unaided.<br>Dashboard loads **< 3 s (95th pct)** and reflects new assignments within **5 min**.                            | Quick usability survey (n ≥ 15) + Lighthouse report.                     |
| **4** | **Security & Compliance**      | Role-based access works; internal scan finds **0 critical vulns**.<br>Traffic secured via **HTTPS (TLS 1.3)**; passwords salted & hashed (bcrypt).                                                                  | Security checklist + scan report.                                        |
| **5** | **Core Feature Completeness**  | MVP features in §4.2 implemented (excluding advanced analytics & notifications).<br>Automated tests cover **≥ 70 % of critical paths**; **0 blocker defects** open at pilot start.                                  | UAT + Test Reports included.                                             |
| **6** | **Stakeholder Satisfaction**   | **Dr. Chad Davis** signs off after a **1-week pilot (8–15 Aug)** with **≤ 3 major issues** outstanding.<br>Average satisfaction rating **≥ 4/5** from instructors/coordinator survey.                               | Sign-off email + survey summary.                                         |
| **7** | **Documentation & Onboarding** | Quick-start guide & inline tour cover main tasks; **≥ 70 %** of new users finish tour on first login.<br>README provides install & deploy steps.                                                                    | Analytics of tour completion + doc review.                               |

---

## 4. High-Level Project Description and Boundaries

## Introduction

This section defines exactly **what the Teaching-Assistant Allocation System will—and will not—deliver** for its first two development phases. It merges every feature discussed so far into a single, authoritative list so all stakeholders share the same expectations.

## In Scope

The following capabilities are committed for delivery (either in the MVP or the first enhancement release):

- **Role-Based Authentication & Access**

  - Secure login and permission matrix for coordinator, instructor, student, and admin roles.

- **Instructor Request Management**

  - Web form for TA needs (hours, skills, count) + dashboard of current/history.
  - CSV bulk-upload for multiple requests.

- **Student Portal**

  - Profile with skills, availability, max-hours.
  - Browse/apply to postings; track application and assignment status.

- **Coordinator Allocation Workspace**

  - Sortable/filterable table of courses, TAs, and status.
  - Drag-and-drop calendar/grid for manual assignments.
  - Conflict checker for time overlaps and hour limits.
  - Term-to-term cloning.

- **Feedback & Performance Tracking**

  - End-of-term instructor feedback forms.
  - Searchable history of ratings/comments.

- **Reporting & Analytics**

  - CSV import of legacy data with field mapping.
  - One-click CSV/PDF export of allocations, applications, feedback.
  - Basic metrics (TAs per course, average load per student, utilisation trends).
  - Audit trail of “who changed what, when.”

- **Notifications & Alerts**

  - Automated email/SMS deadline reminders.
  - Push notices when allocations or feedback are published.

- **Document & Attachment Support**

  - File uploads (e.g., syllabi, résumés) linked to courses or profiles.

- **Desktop-First Responsive UI**

  - Optimised for large screens.

- **Admin Mode**
  - Global settings, user-role management, maintenance utilities.

## Out of Scope

These items are **explicitly excluded** from the current roadmap:

1. Integration with Workday or other enterprise HR/ERP systems.
2. Fully automated optimisation/scheduling algorithms (beyond conflict checks and heuristics).
3. Native mobile apps or mobile-first design.
4. Production-grade multi-language/localisation support.

---

## 5. High-Level Risks

**Risk 1: Time Requirements**

- Impact: Failure to complete project by required deadline
- Mitigation: Team must be vigilent in meeting milestones to stay on track. Using time to get ahead is ideal but goal is to stay on track

**Risk 2: Scope Requirements**

- **Impact:** Failure to meet all functional and usability requirements could result in an incomplete or rejected project.
- **Mitigation:** Clearly define scope in early stages. Prioritize core features in MVP, and track progress through sprint checklists and stakeholder reviews.

**Risk 3: Skill Discrepancy**

- **Impact:** Varying skill levels among developers may lead to slower progress or uneven code quality.
- **Mitigation:** Assign roles based on strengths but promote skill-sharing through code reviews and paired programming.

**Risk 4: Technological Limitations**

- **Impact:** Rejection of proposed tech stack by supervisor may delay development or require rework.
- **Mitigation:** Confirm approval from Dr. Scott early. Choose widely-used, open-source tools that align with functional goals and academic guidelines.

**Risk 5: Team Availability**

- **Impact:** Inconsistent availability of team members may slow progress or cause missed deadlines.
- **Mitigation:** Require commitment of 18 hours minimum per team member across the project duration. Use work logs to track each members contribution.

**Risk 6: Incomplete or Unstable Feature Delivery**

- **Impact:** Poor code quality or untested features may break existing functionality or prevent deployment.
- **Mitigation:** Implement CI/CD with automated tests. Enforce peer reviews and linting rules before merging.

**Risk 7: Miscommunication Between Team Members**

- **Impact:** Misunderstandings can lead to duplicated work, delays, or broken features.
- **Mitigation:** Hold regular stand-ups (2–3 times/week). Use GitHub Projects, group chats, and shared documentation to maintain alignment.

**Risk 8: System Overload During Peak Usage**

- **Impact:** Site crashes or slows down when many users apply or log in at the same time.
- **Mitigation:** Perform load testing with tools like Locust or k6. Optimize database queries and server performance.

**Risk 9: Data Loss or Corruption**

- **Impact:** Loss of TA applications or assignment records would damage user trust and project credibility.
- **Mitigation:** Use transactional database operations, input validation, and scheduled backups.

**Risk 10: Security Vulnerabilities**

- **Impact:** Unauthorized access to user credentials or TA application data could result in data breaches, privacy violations, and loss of trust in the system.
- **Mitigation:** Develop and follow a comprehensive security audit checklist, regularly test for vulnerabilities, and apply updates promptly.

---

## 6. Users, Usage Scenarios and High Level Requirements

### Users Groups:

## Administrator

**Who they are:**  
An IT staff or organisation’s designated sponsor in charge of managing overall system settings, ensuring security and managing user access.

**When they use the system:**

- During initial setup and each term’s configuration (1–2 times per year).
- Periodically for maintenance, audits, and troubleshooting.

**High-Level Goals:**

- Manage user roles, permissions, user security and accessibility.
- Configure global system settings (term, hours caps) to ensure system performance and efficiency.
- Monitor system integrity by using immutable change log.
- Ensure a reliable and secure system for use.

### Proto-Persona

| Attribute           | Description                                                                                                                                     |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**            | Alice Brandt                                                                                                                                    |
| **Age**             | 30                                                                                                                                              |
| **Role**            | System Administrator                                                                                                                            |
| **Tech Comfort**    | High – Due to regular monitoring of system                                                                                                      |
| **Characteristics** | - Detail-Oriented<br>- Proactive when faced with problems<br>- Process-driven                                                                   |
| **Behaviour**       | - Regularly monitors system permissions and user accounts<br>- Frequently imports data<br>- Troubleshoots technical issues like password resets |
| **Preferences**     | - Centralized, intuitive dashboard<br>- Immutable change logs showing user’s audit trails<br>- Intuitive global settings                        |
| **Goals & Needs**   | Streamlined control for user roles/management; reliable import/export system; view full, complete audit trails                                  |
| **Pain Points**     | - Lack of clear, comprehensive view of TA course management<br>- Lack of proper audit trails<br>- Outdated system                               |
| **Quote**           | _“I need a secure, intuitive system that allows me to view and export complete audit trails”_                                                   |

---

## Instructor

**Who they are:**  
Professors/Instructors part of the CMPS department who desire extra support from TAs for their courses.

**When they use the system:**

- At the beginning of each term to submit TA requests.
- Mid-term to track and communicate with TAs.
- End-of-term for feedback and future TA allocations.

**High-Level Goals:**

- Submit TA requests with specified hours, skills, and requirements.
- Assign competent TAs using student profiles and heuristic recommendations.
- Track TA performance using rubrics and comments.
- Receive real-time conflict alerts.
- Accurately track allocation history.

### Proto-Persona

| Attribute           | Description                                                                                                                                              |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**            | Elden Hatfield                                                                                                                                           |
| **Age**             | 39                                                                                                                                                       |
| **Role**            | Professor                                                                                                                                                |
| **Tech Comfort**    | Moderate – Familiar with grading tools but not with managing multiple workflows                                                                          |
| **Characteristics** | - Organized<br>- Strong communication<br>- Likes intuitive tools                                                                                         |
| **Behaviour**       | - Posts/updates course details<br>- Uploads and overrides courses<br>- Edits TA requirements<br>- Provides feedback                                      |
| **Preferences**     | - User-friendly TA request forms<br>- Dashboard showing request status/history<br>- Automated alerts<br>- Easy document uploads                          |
| **Goals & Needs**   | Draft, edit, manage TA request form; View TA assignments; Access past allocation data; Receive real-time alerts; Submit structured feedback              |
| **Pain Points**     | - Delays and uncertainty due to lack of historical data<br>- Limited visibility into TA applicants<br>- Scheduling conflicts<br>- No structured feedback |
| **Quote**           | _“I want to more comfortably find qualified students to be my TAs and make sure assignments are transparent”_                                            |

---

## TA Coordinator

**Who they are:**  
A senior student serving as a volunteer TA responsible for coordinating communications and handling logistical tasks related to TA assignments.

**When they use the system:**  
Throughout the term, especially during assignments and when handling updates, reminders, and conflicts.

**High-Level Goals:**

- Track assigned TAs and their schedules.
- Centralized access to TA information.
- Load analytics and download reports in CSV/PDF format.
- Send notifications via email/SMS.

### Proto-Persona

| Attribute           | Description                                                                                                 |
| ------------------- | ----------------------------------------------------------------------------------------------------------- |
| **Name**            | Nina Tran                                                                                                   |
| **Age**             | 28                                                                                                          |
| **Role**            | TA Coordinator                                                                                              |
| **Tech Comfort**    | High – Regularly manages tasks and coordinates with instructors/students                                    |
| **Characteristics** | - Disciplined with deadlines<br>- Strong communicator<br>- Process-focused                                  |
| **Behaviour**       | - Monitors assignments<br>- Exports summaries<br>- Resolves conflicts<br>- Communicates directly            |
| **Preferences**     | - Centralized dashboard<br>- Immutable change logs<br>- CSV/PDF export with filters<br>- Reusable templates |
| **Goals & Needs**   | Dashboard showing TA data; Import/export tools; Audit trail; Simplified access management                   |
| **Pain Points**     | - Insufficient schedule visibility<br>- Hard to track history<br>- Lack of structured reporting data        |
| **Quote**           | _“I need a system that gives me quick access to view TA schedules and ensuring seamless reporting”_         |

---

## Student / TA Applicant

**Who they are:**  
Undergraduate/Graduate students applying to be TAs.

**When they use the system:**

- Building and modifying their profile.
- Searching and applying for TA positions.
- Tracking their applications and assignments.
- Receiving reminders and reviewing feedback.

**High-Level Goals:**

- Search/apply for TA roles without needing help.
- Receive alerts about openings.
- Use an intuitive interface.

### Proto-Persona

| Attribute           | Description                                                                                                                             |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| **Name**            | Brendon Gonzalez                                                                                                                        |
| **Age**             | 21                                                                                                                                      |
| **Role**            | Computer Science Student                                                                                                                |
| **Tech Comfort**    | High – Used to digital application systems                                                                                              |
| **Characteristics** | - Ambitious<br>- Detail-oriented<br>- Team player                                                                                       |
| **Behaviour**       | - Searches for openings<br>- Creates and submits applications<br>- Monitors status                                                      |
| **Preferences**     | - Simple registration<br>- Transparent process<br>- Real-time notifications<br>- Document management<br>- Application tracking          |
| **Goals & Needs**   | Verified signup; Upload/manage documents; Search/filter openings; Apply to multiple postings; Receive automated alerts; Export schedule |
| **Pain Points**     | - No transparency in selection<br>- Unclear application process<br>- Poor visibility of openings                                        |
| **Quote**           | _“I need to find and apply for available TA positions without confusion”_                                                               |

### Envisioned Usage

## Administrator

**Journey Line:** Alice Brandt

### Journey Line

- Registers with UBC email
- Verifies account
- Logs in and enters admin mode
- Manages all users
- Configures global system settings: term dates, hour caps, roles, and permissions
- Manages all user accounts
- Imports necessary legacy data via CSV with field mapping
- Reviews mapped fields and corrects any errors before confirmation
- Reviews audit log
- Sets up automated notifications
- Exports data in CSV/PDF formats
- Views analytics dashboards
- Downloads any analytics reports
- Reviews system security
- Logs out

### Description

The administrator logs using their UBC email and enters the admin mode. Here, she helps to adjust global settings, manages all user roles/permissions, deactivate/reactivate accounts and reset passwords if needed. She at the very beginning of the term, will import all the necessary legacy TA allocation data with field-mapping, review mapped fields and does any error correction before proceeding. During the working term, she makes sure to examine the audit logs for any recent changes and ensure automated notifications are correctly set up. She then checks exports data in CSV/PDF and downloads the reports. Just before signing out of system, she looks at security to ensure proper working condition.

---

## Instructor

**Journey Line:** Elden Hatfield

### Journey Line

- Logs in with verified UBC email
- Accesses Instructor Request Module from dashboard
- Submits a new TA request with number of TAs, required hours, and skill set
- Attaches necessary documents (e.g., course syllabus)
- Submits TA request or saves as draft
- Views pending and historical requests
- Monitors dashboard for applications
- Assigns appropriate TAs
- Rates TA performance and adds text comments
- Exports TA allocation and feedback as CSV/PDF
- Logs out

### Description

Elden logs into the system with verified UBC email and enters the Instructor Request Module. He uploads the syllabus and any other important document tied to the course and submits the request. This is tracked in his dashboard. Throughout the term, he reviews the student profiles and assigns them as TAs. At the end of the term, Elden completes structured feedback forms for each TA, helping inform future allocations and supporting departmental records.

## TA Coordinator

**Journey Line:** Nina Tran

### Journey Line

- Logs in and accesses the Coordinator Dashboard
- Reviews a sortable/filterable list of assigned TAs and their schedules
- Tracks scheduling updates or conflicts
- Sends individual/group reminders about deadlines
- Acts as liaison between professors and students
- Resolves communication issues
- Generates and exports reports on assignments and schedules
- Logs out

### Description

Nina logs into the system using her UBC email and password, gaining access to the Coordinator Dashboard. Then, she looks at a sortable and filterable list of assigned students and their schedules, ensuring she has a clear overview of upcoming tasks. She actively monitors scheduling updates and potential conflicts, stepping in to resolve issues and communicate changes when needed. To keep students informed, she sends out individual and group reminders about key deadlines. Throughout the term, Nina serves as the bridge between professors and students making sure there is smooth communication, and all concerns are dealt with accordingly. She can also generate and export reports on TA assignments and schedules for reference in meetings or departmental tracking. Once her work is complete, she securely logs out of the system.

---

## Student / TA Applicant

**Journey Line:** Brendon Gonzalez

### Journey Line

- Registers and verifies UBC email
- Logs in
- Creates/Edits TA profile
- Uploads résumé and transcript
- Browses open TA positions
- Applies to multiple TA listings
- Modifies or withdraws application before deadlines
- Tracks application status: "Pending", "Interview", "Assigned", “Declined”
- Receives confirmation upon assignment
- Communicates with instructor and coordinator
- Submits optional end-of-term feedback
- Exports personal TA schedule as iCal
- Logs out

### Description

The student, Brendon, registers with his UBC email and password, verifies his account, and sets up his TA profile by entering skills, relevant courses, and availability. He uploads his résumé and transcript, then browses open TA postings. Brendon applies to multiple positions and can track the status of each application from his dashboard. He receives automated reminders about deadlines and notifications when his application status changes. Once assigned to a course, Brendon exports his TA schedule to his personal calendar, ensuring he can manage his commitments effectively.

## 7. High-Level Requirements and Usage Scenarios

### 7.1 Functional Requirements

- Users **must be able to register** with a verified UBC email address, their legal first and last name, and a password meeting complexity rules (≥ 12 chars, 1 uppercase, 1 lowercase, 1 digit, 1 symbol).
- Users **must be able to verify their email** through a single-use link valid for 24 hours; accounts remain read-only until verification succeeds.
- Authenticated users **must be able to log in** with either email or username plus password.
- Authenticated users **must be able to log out**, which immediately clears all client-side cookies and local-storage tokens.
- Users **must be able to request a password-reset email**, follow a 30-minute link, and set a new password that satisfies the same complexity rules.
- Authenticated users **must be able to change their password** in-app after re-entering the current password for confirmation.
- Authenticated users **must be able to edit personal profile details** (preferred name, phone number, availability blocks) and receive immediate confirmation of changes.
- Students **must be able to create and update a TA profile** containing skills, prior courses, weekly maximum hours, and availability time blocks.
- Students **must be able to upload, replace, and delete résumé or transcript PDFs** of ≤ 5 MB each.
- TAs **must be able to export their personal assignment schedule** as an iCal URL, with one-click “Add to Google/Outlook” support.
- Instructors **must be able to open a TA-request form** from “My Courses” and specify the number of TAs, total hours, and required skills for each lab or section, with inline validation.
- Instructors **must be able to save a TA request as draft, submit, edit, or delete it**; each action is timestamped and written to the audit log.
- Instructors **must be able to view a dashboard** of pending and historical TA requests, filter by term or course, and sort by status or submission date.
- Instructors **must be able to view a master dashboard** listing every TA request, with sortable and filterable columns (course code, instructor, hours, status).
- Instructors **must receive real-time conflict alerts** (toast + red badge) when an assignment overlaps time slots or exceeds a TA’s maximum hours.
- Instructors **must be able to assign or unassign TAs** to course sections via a side-panel form that persists instantly to the database.
- Instructors **must be able to drag-and-drop TA cards** onto a graphical calendar/grid; the server validates the drop and refreshes the UI.
- Instructors **must be able to clone last term’s allocations**, review the draft schedule, adjust assignments, and publish the new term.
- Instructors **must be able to import legacy allocation data** that guides column mapping, previews parsed rows, and commits on confirmation.
- Instructors **must be able to export allocations, student applications, and feedback** as CSV or PDF; exports are generated server-side and streamed to the browser.
- Users **must be able to search courses, instructors, and TAs** via an autocomplete bar that highlights partial matches.
- Students **must be able to browse paginated TA postings**, view full role details, and apply with a single click per posting.
- Students **must be able to withdraw or modify an application** until the coordinator locks the posting; status updates appear in real time.
- Students **must be able to view application status** (“Pending,” “Interview,” “Assigned,” “Declined”) and see an at-a-glance calendar of upcoming duties once assigned.
- Instructors **must be able to submit end-of-term feedback** using structured rubrics and free-text comments for each assigned TA.
- Instructors **must be able to search and filter past feedback** by TA, course, or rating and view aggregate scores during new allocations.
- System **must send automated email/SMS reminders** to students about application deadlines, missing documents, and upcoming TA shifts.
- System **must push real-time notifications** when coordinators publish allocations or instructors release feedback; notifications appear in-app and as web-push.
- Users **must be able to post announcements or questions** on a discussion board; replies trigger in-app and email notifications for subscribed users.
- Users **must be able to send direct messages and create group chats** with markdown formatting and file attachments up to 10 MB.
- System **must generate analytics dashboards** (e.g., TAs per course, average hours per TA, utilisation trends) visible to coordinators and admins.
- Users with permission **must be able to download dashboard data as CSV**.
- Admins **must be able to enter Admin Mode** to adjust global settings (term dates, hour caps), manage user roles/permissions, deactivate or reactivate accounts, and reset passwords.
- Admins **must be able to view and export a complete audit trail** of all create, update, and delete operations, including before/after values and actor metadata.
- Instructors and TAs **must be able to attach documents** (syllabi, résumés, feedback PDFs) to courses, requests, or profiles; files are stored in versioned object storage.

### 7.2 Non-Functional Requirements

- System must be compatible with various browsers including FireFox, Chrome, Safari, Microsoft Edge
- The UI **must be fully responsive down to 1024 px and up to 4k px**, switching to a compact layout on smaller screens while preserving functionality.
- All accounts must be authenticated with ubc email
- System must be developed following industry best practices for readability, documentation, and modularity
- System must support English as its primary language
- System must be available all time with no abruption
- System must support 250 active users using the platform concurrently at the same time without server crash or noticable server degradation

### 7.3 Technical Requirements

- **Development Environment**
  - Node.js (v18.x or higher) installed for local development
  - Docker and Docker Compose for containerized environment setup
  - PostgreSQL client (e.g., psql, TablePlus) for local DB access and debugging
  - Git for version control and GitHub access
  - Code editor (preferably VS Code) with extensions:
    - ESLint
    - Prettier
    - Tailwind CSS IntelliSense
    - Drizzle
- **Frontend**

  - React components built using functional patterns
  - Tailwind CSS for utility-first styling
  - Next.js routing and rendering (SSR, SSG, or ISR as needed)
  - State management via React hooks or lightweight libraries (e.g., Zustand)

- **Backend & API**

  - Next.js API routes used for server-side logic and RESTful endpoints
  - Drizzle ORM configured for database access with PostgreSQL
  - Environment variables managed via `.env` files
  - Input validation and centralized error handling

- **Database**

  - PostgreSQL used for relational data storage
  - Database schema managed using Drizzle migrations
  - Proper indexing and relational modeling for performance and data integrity

- **CI/CD & Deployment**

  - Docker setup for local and production environments
  - GitHub Actions configured for:
    - Linting and testing workflows on push/pull
    - Build, test and deployment automation
  - Secure management of confidential data like passwords and environment variables

- **Hosting & Infrastructure**

  - Frontend/API deployable to Vercel or similar platforms
  - PostgreSQL hosted locally or via Railway, Supabase and other cloud services

- **Security & Performance**
  - HTTPS enabled in production
  - Basic API security measures (e.g., rate limiting, authentication)
  - Performance optimizations using Next.js features (e.g., image optimization, caching)

### 7.4 User Requirements

- As a user, I can register for a new account by providing an email and password.
- As an authenticated user, I can verify my email address after registration.
- As an authenticated user, I can log in with my email and password.
- As an authenticated user, I can log out to end my session.
- As an authenticated user, I can request a password reset link via email.
- As an authenticated user, I can change my password when logged in.
- As an authenticated user, I can edit my profile details (name, contact info).
- As a authenticated user(student), I can upload documents (résumé, transcripts) to my profile.
- As an instructor, I can access the TA request form.
- As an instructor, I can specify number of TAs, hours, and skills in a request.
- As an instructor, I can save a TA request draft.
- As an instructor, I can submit a TA request.
- As an instructor, I can view pending TA requests.
- As an instructor, I can view historical TA requests.
- As an instructor, I can edit submitted TA requests.
- As an instructor, I can delete TA requests.
- As the instructor, I can access the instructor dashboard.
- As the instructor, I can sort and filter TA requests.
- As the instructor, I can view conflict alerts for overlapping assignments.
- As the instructor, I can manually assign a TA to a course section.
- As the instructor, I can unassign a TA from a course.
- As the instructor, I can drag-and-drop TA cards on a calendar view.
- As the instructor, I can export allocations to CSV.
- As the instructor, I can export allocations to PDF.
- As a student, I can browse open TA positions.
- As a student, I can apply to a TA position.
- As a student, I can withdraw a TA application.
- As a student, I can view my application status.
- As an instructor, I can fill out end-of-term feedback forms.
- As an instructor, I can submit feedback ratings and comments.
- As the instructor, I can search and view past feedback.
- As an admin, I can import legacy allocation data via CSV with field-mapping.
- As an admin, I can map CSV fields during import.
- As an admin, I can export application and feedback data to CSV.
- As an admin, I can export application and feedback data to PDF.
- As an authenticated user, I can view basic analytics dashboards.
- As an authenticated user, I can download analytics data for external analysis.
- As an authenticated user, I can receive automated email reminders for deadlines.
- As an authenticated user, I can receive push notifications when allocations or feedback are published.
- As the coordinator, I can view smart TA assignment suggestions.
- As the coordinator, I can save allocation templates.
- As an authenticated user, I can attach documents to courses or applications.
- As a TA, I can export my assignment schedule as an iCal file.
- As an admin, I can configure global system settings.
- As an admin, I can manage user roles and permissions.
- As an admin, I can view the audit trail of user actions.
- As an admin, I can reset a user’s password.
- As an authenticated user, I can update my notification preferences (email/SMS/push).

### 7.5 Usage Scenarios

## Administrator: Alice

### Specific Situation

Alice, the department administrator, receives a request from an instructor who cannot post a TA request due to insufficient permissions. At the same time, a student submits a support request about a forgotten password.

## Normal Flow of Events (Journey Line)

1. Alice logs into the system using her UBC email (Role-Based Authentication & Access Control).
2. She navigates to Admin Mode and updates the instructor’s role permissions, enabling them to post TA requests.
3. While logged in, Alice sees an email from a student who forgot their password.
4. She sends a password reset email to the student and confirms the change.
5. Before logging out, Alice reviews the audit trail for recent user modifications, confirming all timestamps.
6. She exports the audit log and schedules system reports.
7. Satisfied that all tasks are complete, Alice logs out.

### What Can Go Wrong

- If Alice tries to update permissions for a non-existent user: The system displays an error and prevents the change.
- If the password reset email fails to send: Alice receives a notification and can retry or contact assistance.
- If the audit log export fails due to a network issue:The system prompts Alice to retry.

### Other Activities at the Same Time

- Instructors are submitting TA requests and reviewing applications.
- Students are updating profiles and applying for positions.
- The TA Coordinator is checking schedules to prepare reminders.

### Ending State

- Instructor’s permissions are updated.
- Student’s password issue is resolved.
- Audit logs are reviewed and exported.
- Alice logs out successfully.

## Instructor: Elden

### Specific Situation

Elden needs to request TAs for his courses for the upcoming term and later provide feedback on their performance.

## Normal Flow of Events (Journey Line)

1. Elden logs into the system using his UBC email and password.
2. He opens the “My Courses” section and selects a course.
3. He fills out the TA request form: number of TAs, required hours, skills, and attaches the syllabus.
4. He submits the request and monitors the dashboard for updates.
5. As student applications arrive, Elden reviews profiles and attached résumés.
6. He assigns the most suitable TAs. If a conflict or hour cap issue arises, the system provides a real-time alert and blocks the assignment.
7. At the end of term, he completes structured feedback forms for each TA.
8. He exports TA allocation and feedback summaries as CSV/PDF for departmental records.
9. Elden logs out.

### What Can Go Wrong

- If Elden submits a TA request with incomplete details:The system highlights missing fields and prevents submission.
- If the syllabus is uploaded in an unsupported format:The system prompts him to upload a valid file.
- If he assigns a student already scheduled elsewhere:A conflict alert is shown and the assignment is blocked.

### Other Activities at the Same Time

- Students are applying for TA positions and updating profiles.
- The TA Coordinator is sending reminders about deadlines.
- The Administrator is updating settings and running reports.

### Ending State

- All TA requests are submitted and processed.
- Assignments are made without conflicts.
- Feedback is recorded.
- Important records are downloaded.

## TA Coordinator: Nina

### Specific Situation

Nina, a senior TA Coordinator is preparing for mid-term check-in meeting with department head. She needs to review current TA assignments, gather analytics and send out reminders to ensure everyone is aware of the upcoming meeting.

## Normal Flow of Events (Journey Line)

1. Nina logs into the system using her UBC email.
2. She accesses the Coordinator Dashboard to view all current student assignments and their schedules.
3. Nina applies dashboard filters to quickly spot students with heavy workloads or those assigned to multiple courses.
4. Nina performs some basic analytics to present a report displaying the average assignment load per student and overall student allocation trends for the term.
5. She then exports that report and the current assignment list as a PDF and CSV files, which can be used to share with the department at her meeting.
6. Nina uses the system to send an automated group email reminder to all students about the upcoming meeting and includes the exported schedule as an attachment.
7. She monitors feedback submitted for students, stating any issues like commitment that need to be discussed during the meeting.
8. After confirming all reminders are sent and reports are exported, schedules are current, and feedback reviewed, Nina logs out of system.

## What Can Go Wrong

- If student email is invalid: The system informs Nina that the reminder could not be released.
- If the analytics report or export fails: The system prompts Nina to retry or download in another workable format which is mentioned.
- If the dashboard data is out of date: Nina would contact the administrator for extra technical support.

## Other Activities at the Same Time

- Instructors are submitting their mid-term feedback about their TAs (students).
- Students are updating their availability or checking their assignments in the student portal.
- The administrator is updating user permissions or running an audit.

## Ending State

- Nina has reviewed all current student assignments and analytics, exported reports, and sent reminders about the meeting.
- She has a list of key feedback items to deliberate.
- All students and the department head are informed and prepared for the mid-term review.
- Nina logs out since everything is well organized for the meeting.

## Student: Brendon

### Specific Situation

Brendon, an undergraduate student, is seeking a TA position for the upcoming term and wants to track his application status and assignments.

## Normal Flow of Events (Journey Line)

1. Brendon registers with his UBC email, verifies his account, and logs into the system.
2. He updates his TA profile, adding prior courses, weekly availability, and total working hours.
3. He uploads his résumé and transcript in PDF format.
4. Brendon looks at the available TA postings and applies to several courses using the student portal.
5. He checks his application dashboard daily to track the status of each application.
6. When an instructor assigns him to a course, Brendon receives a notification and sees the assignment appear in his dashboard.
7. He exports his TA schedule information to iCal for integration with his personal calendar.
8. At the end of term, Brendon receives feedback from instructors in his profile.
9. With the process all finished, Brendon logs out.

## What Can Go Wrong

- If Brendon uploads a résumé over the file size limit: The system rejects the file and prompts him to upload one that follows the size restriction.
- If he tries to apply to a course after the deadline: The system blocks the application and notifies him.
- If his profile is incomplete: The system sends a reminder and prevents him from submitting applications until all required areas are filled.

## Other Activities at the Same Time

- Instructors are reviewing applications and making assignments.
- The TA Coordinator is sending reminders about deadlines.
- The administrator is importing new data or updating user accounts.

## Ending State

- Brendon’s applications is submitted and soon he gets assigned to a course.
- Brendon’s schedule is up to date and exported, and he has received feedback from instructors about his performance.

---

## 8 Feature List

### 8.1 Core Features (MVP)

- **Role-Based Authentication & Access Control**

  - Secure email-and-password login for **Coordinator (client)**, **Instructor**, and **Student** roles.
  - Granular permissions so each role sees only its authorised data and actions.

- **Instructor Request Module**

  - Submit TA needs per course or lab (head-count, required hours, special skills).
  - Visual summary panel of pending requests and historical submissions.

- **Coordinator Dashboard**

  - Sortable / filterable interface to assign or reassign TAs.
  - Real-time status of each assignment with conflict highlights and on-the-fly adjustments.

- **Student Portal**

  - Create and manage profile (skills, availability).
  - Browse open TA positions, apply to multiple courses, and track application status.
  - At-a-glance calendar of upcoming TA duties once assigned.

- **Feedback Collection & History Storage**

  - End-of-term forms for instructors to rate TA performance (ratings + comments).
  - Feedback stored and searchable for future allocation decisions.

- **Import / Export Reporting**

  - **Import:** Guided CSV upload of legacy allocation data with field-mapping assistance.
  - **Export:** One-click CSV and PDF of current allocations, applications, and feedback summaries.

- **Basic Analytics**

  - Actionable metrics (total TAs per course, average assignment load per student, term-over-term utilisation) displayed in tables and downloadable as CSV.

- **Desktop-First Responsive UI**

  - Clean, uncluttered layout optimised for large screens; gracefully degrades on smaller devices.

- **Admin Mode**
  - Global settings (term dates, hour caps), role & permission management.
  - Audit of user activity and maintenance tasks (reset passwords, clear test data).

### 8.2 Enhancements (High-Value)

- **Notifications & Alerts**

  - Automated email/SMS reminders to students about upcoming deadlines.
  - Push notifications when coordinators publish allocations or feedback.

- **Smart Suggestion Engine**

  - Conflict checks for overlapping times or excess hours.
  - Heuristic recommendations spotlighting TAs with relevant prior course experience.

- **Drag-and-Drop Scheduling UI**

  - Graphical calendar/grid where coordinators drag TA “cards” onto course/lab slots.

- **Term-to-Term Cloning**

  - One-click copy of the previous term’s setup with editable tweaks.

- **Audit Trails & Reporting**

  - Immutable change log showing **who changed what, when** for compliance and rollbacks.

- **Document & Attachment Support**

  - Upload supplementary files (course syllabi, TA résumés, feedback PDFs) tied to courses or assignments.

- **Integration with Calendar**
  - iCal export so TAs can subscribe to their assignment schedule in Google or Outlook.

## 9. Proposed Tech Stack

- **Frontend**

  - **Next.js (React + Tailwind CSS)** – Full-stack framework for dynamic UI, SSR/SSG, and built-in routing
  - **Tailwind CSS** – Utility-first styling for rapid, responsive design

- **Backend**:

  - **Next.js API Routes (Node.js)** – Server-side logic and API endpoints within the same codebase
  - **Drizzle ORM** – Type-safe database client for PostgreSQL

- **Database**:

  - **PostgreSQL** – Robust, open-source relational database

- **Deployment & DevOps**:
  - **Docker** – Containerization for consistent environments
  - **GitHub Actions** – CI/CD automation for testing and deployment

---

## 10. Assumptions and Constraints

### 10.1 Assumptions

- **Infrastructure is available.**  
  A suitable server/hosting environment will be ready for build, staging, and production deployments.

- **Tech stack is approved.**  
  The proposed stack (Node.js + React front-end, PostgreSQL, CI/CD pipeline) meets UBC IT policy and gains sign-off from Dr Scott and the sponsor.

- **Historical data is delivered.**  
  Clean TA-allocation CSV files (with field mappings) becomes available no later than **7 June 2025** for initial database seeding and schema validation.

- **Team bandwidth is stable.**  
  Core team members (PM, FE/BE devs, QA, UX) can devote ~20 hours/week each through **8 Aug 2025**.

- **Scope is bounded.**  
  Phase 1 excludes mobile apps, external HR/payroll integrations, and auto-scheduling algorithms.

- **Authentication pathway is feasible.**  
  Either CWL single sign-on or a custom login system can be implemented without external blockers.

- **Sponsor is technically literate.**  
  The sponsor understands the stack/workflows well enough to provide timely feedback and perform UAT.

### 10.2 Constraints

- **Fixed academic timeline.**  
  All MVP features must ship between **16th May – 8th Aug 2025** to align with the capstone schedule.

- **Data-dependency window.**  
  Late delivery of the 7 June CSV dataset will compress testing and may delay go-live.

- **Environment provisioning.**  
  Dev/stage servers, CI/CD, and DB access **must** be ready before Sprint 1; any delay stalls coding and QA.

- **Policy & workflow alignment.**  
  UI/UX and reports must conform to existing departmental TA-assignment processes and templates.

- **Compliance gate.**  
  UBCO security/privacy approval is mandatory before production data can be stored or backed up.

- **Stack approval & licensing.**  
  Only open-source, no-cost libraries pre-approved by Dr Scott may be used.

- **Skill variance.**  
  Team experience levels differ; extra ramp-up and peer review are required to maintain code quality.

- **Stakeholder availability.**  
  Sponsor and client **must** attend scheduled requirement, design, and UAT reviews; missed sessions risk timeline slippage

---

## 11. Teamwork Planning

- Roles and responsibilities

  - i. Project Manager: Enesh Jakhar

    - Maintain project documentation, including charters and meeting minutes
    - Track project milestones and deliverables
    - Mediate and resolve team conflicts

  - ii. Scrum Master: Rayman Sarowa

    - Facilitate agile ceremonies (stand-ups, sprint planning, retrospectives)
    - Remove blockers and support team progress

  - iii. DevOps Lead: Syed Saad Ali

    - Oversee CI/CD pipelines and infrastructure automation
    - Manage cloud resources and deployment environments
    - Ensure system reliability and scalability
    - **Developers:** Rayman Sarowa

  - iv. Frontend Lead: Merin Jayeson

    - Oversee UI/UX development
    - Ensure code quality and adherence to design standards
    - Mentor frontend developers
    - **Developers:** Henry Pak, Enesh Jakar, Atahar Imtiaz

  - v. Backend Lead Henry Pak

    - Architect and maintain APIs and server-side logic
    - Optimize database performance
    - Guide backend development team
    - **Developers:** Rayman Sarowa, Enesh Jakar, Atahar Imtiaz

  - vi. Security Lead: Syed Saad Ali

    - Implement security best practices
    - Conduct code and infrastructure security reviews
    - Respond to vulnerabilities and incidents
    - **Developers:** Henry Pak, Enesh Jakar

  - vii. QA Lead: Rayman Sarowa
    - Develop and implement testing strategies
    - Coordinate manual and automated testing
    - Track and report bugs/issues
    - **Developers:** Syed Saad Ali, Merin Jayeson

- Communication strategy

  - **Consensus-First Approach**  
    We aim to reach unanimous agreement through open discussion, ensuring everyone’s voice is heard before any decision is finalized.
  - **Time-Boxed Fallback**  
    If consensus is not achieved within 48 hours or two synchronous meetings, we move to a fallback mechanism:

    1. **Rotating Decision Lead:** Each major domain (e.g., frontend, backend, UX) has a lead who casts the deciding vote.

    2. **Supermajority Vote:** If domain leads disagree, a 4/6 (≈ 67%) supermajority of the full team will decide.

  - **Role-Based Authority**  
    For domain-specific decisions (e.g., UI styling), the designated role lead has final say, informed by input from the rest of the team.

- Conflict resolution plan

  - **Direct Discussion**  
    Team members should first raise and try to resolve disagreements directly (1:1 or small group) within 24 hours of the issue arising.
  - **Mediated by Project Manager**  
    If the conflict remains unresolved after 24 hours, the Project Manager will schedule a mediation session to hear all sides and propose a solution.
  - **Escalation to Project Coordinator**  
    Should mediation fail or if there is a tie in proposed solutions, the issue will be escalated to the Project Coordinator for final guidance.
  - **Handling Unresponsive / Underperforming Members**
    1. **First Warning:** Project Manager reaches out privately to diagnose blockers.
    2. **Second Warning:** If no improvement after one week, tasks are redistributed among the team and the Project Coordinator is informed.
    3. **Formal Review:** Continued underperformance triggers a team meeting with the Project Coordinator to agree next steps (e.g., reduced scope, reassignment).

- Sprint schedule (if Agile)

---

## 12. Project Scope

### 12.1 Deliverables

- D1: Team Charter
- D2: Project Plan
- D3: Role-Based Authentication & Access Control
- D4: Notifications & Alerts
- D5: Web-based platform for TA Management System
- D6: System design and architecture documentation ( Use-case, UML)
- D7: Any necessary APIs Token, Keys and their passwords
- D8: First-time walkthrough (“tour”) video for each role, with tooltips and inline help.
- D9: FAQ/knowledge-base section/ document for common questions (e.g. “How do I reassign a TA?”). (optional)
- D10: Maintenance Documentation

### 12.2 Exclusions

- Not included in this project:
  - E1: Work on other platform except desktop
  - E2: No accessibility apart from colour blindness
  - E3: Compatibility with workday and cwl
  - E4: TA work implementation on the platform (third party)

---

## 13. Acceptance Criteria

AC1 – **Team Charter**

- The team charter must include:
  - A team name and the full names of all team members
  - A concise mission statement and clearly defined team goals
  - Roles and responsibilities assigned to each team member
  - Agreed-upon working norms and expectations
  - A conflict resolution strategy
  - A structured decision-making process
  - A method for maintaining accountability within the team
  - Signatures (digital or physical) of all team members to confirm agreement

AC2 – **Project Plan**

- The project plan must:
  - Clearly state the justification and purpose of the project
  - Define measurable objectives and success criteria
  - List and describe both functional and non-functional requirements
  - Specify the technology stack (e.g., frontend, backend, database, hosting, tools)
  - Include a milestone-based schedule with estimated timelines and responsibilities

AC3 – **Role-Based Access Control**

- The system must implement fully functional role-based authentication and access control:
  - TA, Instructor, and Coordinator roles must be enforced
  - Access to pages, data, and actions must be strictly limited by user role
  - Unauthorized access attempts must be logged and securely handled

AC4 – **Notifications and Alerts**

- The system must provide a fully functional notification and alert system:
  - In-app alerts for key events (e.g., assignment updates, application confirmations)
  - Optional email notifications for important changes
  - Notifications must be context-aware and role-specific

AC5 – **Functional Web Application**

- The web application must be:
  - Fully developed and deployed with all required core functionalities
  - Responsive and primarily optimized for desktop use
  - Tested across major modern browsers and devices for compatibility

AC6 – **System Design and Architecture Documentation**

- Before development begins, the team must produce:
  - A UML diagram showing key classes/components and their relationships
  - A use case diagram outlining system functionality from the user perspective
  - Documentation must be reviewed and approved before coding starts

AC7 – **API and Credential Documentation**

- All integrations and sensitive access components must be documented:
  - List of all third-party APIs, tokens, keys, and services used
  - Secure storage methods for keys and passwords must be outlined
  - Instructions for regenerating or updating credentials if needed

AC8 – **First-Time Walkthrough Video**

- A walkthrough video must be created that:
  - Introduces each team member and their project responsibilities
  - Explains the role(s) each member focused on (frontend, backend, security, etc.)
  - Highlights the collaborative elements and team processes followed

AC9 – **Maintenance Documentation**

- A Maintenance Log and Documentation must be maintained:
  - Details all updates, bug fixes, feature enhancements, and patches
  - Provides version history and changelog
  - Includes procedures for future updates and system health checks

## 14. Summary milestone schedule

### Deliverables & Milestones

_Weekly sprints close **every Tuesday** with an internal demo; course-level deliverables are highlighted in bold._

| Date             | Milestone / Deliverable                                                                                                       |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| **May 20 (Tue)** | Charter sign-off                                                                                                              |
| **May 27 (Tue)** | **Sprint 0 Demo + Project Plan Submission** – repo & CI/CD live; tech-stack approval; detailed scope, timeline, risk register |
| **Jun 03 (Tue)** | **Sprint 1 Demo + Design Package Submission** – architecture diagram, use-case flows, full UI mock-ups                        |
| Jun 06 (Fri)     | **Design Video Presentation** – 5-min walkthrough of architecture & UI; faculty feedback                                      |
| **Jun 10 (Tue)** | Sprint 2 Demo – role-based auth skeleton, initial DB schema, basic instructor TA-request form                                 |
| **Jun 13 (Fri)** | **Mini-Presentation #1** – live demo of first envisioned-usage slice; basic tests shown                                       |
| **Jun 17 (Tue)** | Sprint 3 Demo – coordinator dashboard (read-only), student profile editor                                                     |
| **Jun 24 (Tue)** | Sprint 4 Demo – coordinator can assign/unassign TAs; real-time conflict flags; email/SMS service wired                        |
| **Jul 01 (Tue)** | Sprint 5 Demo – student job board (apply / withdraw); CSV import wizard; basic analytics tables & CSV export                  |
| **Jul 04 (Fri)** | **MVP Mini-Presentation** – Feature Set #1 complete & tested; client review                                                   |
| **Jul 08 (Tue)** | Sprint 6 Demo – drag-and-drop scheduler alpha; notification centre; admin console basics                                      |
| **Jul 15 (Tue)** | **Sprint 7 Demo + Peer Testing Kick-off** – Smart Suggestion Engine v1; begin cross-team testing                              |
| **Jul 22 (Tue)** | Sprint 8 Demo – bug-fix burst, immutable audit trail, term-to-term cloning                                                    |
| **Jul 25 (Fri)** | **Test-O-Rama** – full-scale system & user testing with all stakeholders                                                      |
| **Jul 29 (Tue)** | Sprint 9 Demo – Release Candidate 1; performance/security hardening; deployment scripts validated                             |
| **Aug 05 (Tue)** | Sprint 10 Demo – final QA sign-off, user manual & training deck frozen                                                        |
| **Aug 08 (Fri)** | **Final Project Submission & Group Presentations** – Feature Set #2 delivered; final demo & hand-off                          |

## 15. Teamwork Planning and Anticipated Hurdles

| Category            | Enesh Jakhar                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    | Rayman Sarowa                                                                                                                                                 | Henry Pak                                                                                                                                                                                                                                          | Syed Saad Ali                                                                                                                                                 | Atahar Imtiaz                                                                                            | Merin Jayeson                                                                                                                                                                                           |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Experience**      | • **HelpMe AI Knowledge-Base (Directed Studies)** – React front-end, Nest/TypeORM back-end, Postgres, QA tooling.<br>• **Discord-Clone Chat App** – WebSocket channels, media uploads, channel/role moderation tools.<br>• **Advanced HCI AR Prototype** – Unreal Engine 5 C++ prototype solving the “fat-finger” selection problem.<br>• **Game of the Amazons MCTS AI** – Java, heuristic switching, SmartFox networking.<br>• **CUDA Image-Processing Lab** – GPU kernels for real-time convolution filters. | Has experience in python, javascript, html. Developed tasks app using flask, firebase, and html. Developed interactive applications using JS                  | Full stack development of discord clone with Next.js framework in typescript. Project experience in python for deep learning and computer vision projects.                                                                                         | Web Development, Databases, Backend Development, System Design                                                                                                | Full stack development of discord clone with Next.js framework in typescript.                            | Has some experience in the front-end using React. I worked on Java, Javascript, HTML                                                                                                                    |
| **Good At**         | • Full-stack TypeScript (React/Next, Node/Nest).<br>• Java OOP & algorithm design (MCTS, heuristics).<br>• C++ prototyping in Unreal Engine.<br>• SQL/PostgreSQL schema & query development.<br >Agile project management – sprint planning, backlog & risk tracking.<br>• Clear technical writing & sprint demos.<br>• Stakeholder communication & client presentations.                                                                                                                                       | Backend development, following software development process                                                                                                   | Skilled in full-stack development with TypeScript; experienced in deep learning with Python                                                                                                                                                        | System Design, Backend Development, Software engineering practices                                                                                            | Web Development ( HTML, CSS, Javascript, PHP), Unity, SQL, Java.                                         | Good at JavaScript and HTML. Java.                                                                                                                                                                      |
| **Expect to learn** | • Deeper DevOps (CI/CD with GitHub Actions & Docker).<br>• Web & data-security hardening.<br>• Large-scale integration/regression testing pipelines.<br>• Formal UX research and statistical analysis of user studies.                                                                                                                                                                                                                                                                                          | PostgreSQL. Dockerization and more on DevOps. Improve skills of testing and coding in javascript. Scrum methodology. Using clockify to manage and track time. | Looking to gain more hands-on experience with front-end development using React and Tailwind CSS and DevOps knowledge with Docker and other orchestration tools. I also want to practice project management throughout the process of the project. | Working knowledge in DevOps, Security, and Quality Assurance—including relevant tools—and the ability to execute related tasks collaboratively within a team. | DevOps, Security, keeping track of time during project management, Docker, Team based Scrum environment. | Learn more about Dockerization and how it works.Improve ability to write proper tests/code and better understand how PostgreSQL works. Keep a better track of time spent on the project using clockify. |

### Revised ✔-Assignment Guidelines

To ensure shared ownership while providing sufficient support, each row in the matrix should have **3–4 check-marks**:

1. **Primary Lead (✔)**  
   – Owns day-to-day coordination: writes tickets, merges PRs, runs demos.

2. **Co-Leads (1–2 more ✔)**  
   – Actively implement features alongside the lead, collaborate on design, and peer-review each other’s work.

3. **Backup (1 ✔)**  
   – Steps in if lead or co-leads are unavailable; reviews all deliverables for quality and completeness.

4. **No more than 4 ✔ per row**  
   – Additional teammates still contribute by reviewing PRs and testing, but don’t get a ✔.

5. **Sprint Planning Confirmation**  
   – At the start of each sprint, the team agrees on exactly which 3–4 members will receive ✔ for each task/feature.

| Category of Work/Features                       | Enesh Jakhar | Henry Pak | Syed Saad Ali | Rayman Sarowa | Atahar Imtiaz | Merin Jayeson |
| ----------------------------------------------- | ------------ | --------- | ------------- | ------------- | ------------- | ------------- |
| Project Management: Kanban Board Maintenance    | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            |               |
| System Architecture Design                      | ✔️           | ✔️        | ✔️            |               |               |               |
| User Interface Design                           | ✔️           | ✔️        |               | ✔️            | ✔️            | ✔️            |
| CSS Development                                 | ✔️           |           |               | ✔️            | ✔️            | ✔️            |
| Dockerization                                   | ✔️           |           | ✔️            | ✔️            | ✔️            | ✔️            |
| CI/CD                                           | ✔️           |           | ✔️            | ✔️            |               |               |
| Security                                        |              |           | ✔️            |               | ✔️            |               |
| Quality Assurance                               | ✔️           |           | ✔️            |               | ✔️            |               |
| Database setup                                  | ✔️           | ✔️        |               | ✔️            | ✔️            |               |
| Database management                             | ✔️           | ✔️        |               | ✔️            |               |               |
| Presentation Preparation                        | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            | ✔️            |
| Design Video Creation                           | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            | ✔️            |
| Design Video Editing                            | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            | ✔️            |
| Design Report                                   | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            | ✔️            |
| Final Team Report                               | ✔️           | ✔️        | ✔️            | ✔️            | ✔️            | ✔️            |
| F1 – Role-Based Authentication & Access Control | ✔️           | ✔️        | ✔️            | ✔️            |               |               |
| F2 – Instructor Request Module                  | ✔️           | ✔️        | ✔️            | ✔️            |               |               |
| F3 – Instructor Dashboard                       | ✔️           | ✔️        | ✔️            |               | ✔️            |               |
| F4 – Student Dashboard                          | ✔️           |           | ✔️            | ✔️            |               | ✔️            |
| F5 – Feedback Collection & History Storage      | ✔️           |           | ✔️            | ✔️            |               |               |
| F6 – Import / Export Files                      |              | ✔️        | ✔️            | ✔️            |               |               |
| F7 – Basic Analytics                            | ✔️           | ✔️        | ✔️            | ✔️            |               |               |
| F8 – Desktop-First Responsive UI                | ✔️           | ✔️        | ✔️            |               | ✔️            | ✔️            |
| F9 – Admin Dashboard                            | ✔️           | ✔️        | ✔️            |               | ✔️            |               |
| F10 – Notifications & Alerts                    | ✔️           | ✔️        | ✔️            | ✔️            |               |               |
| F11 – Smart Suggestion Engine                   | ✔️           | ✔️        | ✔️            |               |               | ✔️            |
| F12 – Drag-and-Drop Scheduling UI               | ✔️           | ✔️        |               | ✔️            | ✔️            |               |
| F13 – Term-to-Term Cloning                      | ✔️           |           | ✔️            |               | ✔️            | ✔️            |
| F14 – Audit Trails & Reporting                  |              |           | ✔️            |               | ✔️            |               |
| F15 – Document & Attachment Support             |              | ✔️        | ✔️            |               |               | ✔️            |
| F16 – Calendar Integration (iCal export)        |              | ✔️        | ✔️            |               | ✔️            |               |
