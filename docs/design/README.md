# System Design

## Introduction

This file is the design document for TA Allocation and Management System which covers architecture design, use case models, database design, level 0 and level 1 data flow diagram along with the UI design of the system. The goal of the TA allocation and Management System, which is a web application, is to create a simpler and more effective method for the allocation of TAs to courses and the management of those TAs as well. The system will also deal with TA feedback. The allocation and management is conducted by the CMPS department which will require the TA scheduler and staff to be able to receive up to date information on professor needs, courses, and past data on previous allocations. This system addresses widespread concerns about the inefficiency of the current process—professors often struggle to find suitable TAs, and students face confusion about application timelines and procedures. Overall, the new system aims to make TA allocation more transparent, accessible, and efficient for all parties involved.


## System Architecture Design
![Please view images folder](image/architecture-design-diagram.png)
### Why We Chose This Architecture

We chose the **Layered Architecture Pattern** for the following reasons:

1. **Separation of Concerns**: Each layer has a specific role, making the system easy to maintain, test, and develop.
2. **Monolithic Yet Modular**: The use of Next.js allows for frontend and backend code to live in the same repo but in separate modules, increasing the modularity of the project.
3. **Scalability**: Each component is loosely coupled, which allows parts of the system to evolve independently or be scaled out later (e.g., convert API routes to microservices).
4. **CI/CD Compatibility**: The layered structure integrates naturally with GitHub Actions, Docker, and cloud platforms like Vercel for seamless deployment.
## Component Breakdown

### Frontend Layer

| Component       | Role |
|-----------------|------|
| **Next.js App** | Handles UI rendering (SSR/SSG), routing, and user interaction. |
| **API Calls**   | Communicates with backend API routes using HTTP. |

This layer is responsible for everything the user sees and interacts with.

---

### Reverse Proxy Layer

| Component | Role |
|-----------|------|
| **Nginx** | Acts as a reverse proxy to route incoming HTTP/HTTPS requests to the appropriate container (Frontend or Backend). Handles SSL termination, static asset caching, and request forwarding. |

This layer decouples external user access from internal service architecture. It provides a unified entry point to the system, improves performance via caching, and enhances security through request filtering and SSL termination. It also simplifies container-to-container communication by abstracting internal ports and hostnames from the public interface.

---

### Backend Layer

| Component             | Role |
|------------------------|------|
| **Next.js API Routes** | Handles server-side logic, processes requests, and implements application logic. |
| **Drizzle ORM**         | Provides type-safe access to the database. |
| **PostgreSQL DB**      | Stores persistent application data such as users, TAs, courses, and assignments. |

The backend layer includes both business logic and data management. The database is accessed exclusively through the backend and is tightly integrated via Prisma ORM.

---

### CI/CD and Deployment Layer

| Component         | Role |
|-------------------|------|
| **GitHub Actions**| Automates testing and deployment workflows. |
| **Docker**        | Packages the application for consistent deployment. |

Supports continuous integration, testing, and reliable deployment across environments.

---
## Use Case Models

[View TA Allocation Use Cases](./ta_allocation_use_cases.md)

### UML diagram
![Please view images folder](images/TA-allocation-and-Management-UML-diagram.png)

## Database Design 

Provide an ER diagram of the entities and relationships you anticipate having in your system (this will most likely change, but you need a starting point).  In a few sentences, explain why the data is modelled this way and what is the purpose of each table/attribute.  For this part, you only need to have ONE diagram and an explanation.


### Entity-Relationship Diagram Explanation

This ER diagram models the core entities and relationships in the **TA Allocation and Management System**, focusing on user roles, application workflows, TA assignments, and feedback collection.

### Key Entities and Their Purpose

- **User**  
  Stores common attributes for all users (e.g., name, email, role). It acts as the base entity for authentication and access control.

- **Student / Instructor / Scheduler**  
  Specialized user roles with additional attributes.  
  - *Instructor* is linked to course creation and TA requests.  
  - *Student* can apply for TA positions.  
  - *Scheduler* manages assignments and oversees the system.

- **Course**  
  Represents a university course. Each course is linked to an instructor and associated with TA requests and allocations.

- **TA_Request**  
  Captures instructor-submitted requests specifying the number of TAs, required skills, and hours. Forms the basis for student applications.

- **Application**  
  Represents a TA application submitted by a student in response to a request. Tracks status, ranking, and submission timestamps.

- **Assignment**  
  Records the final assignment of a TA to a course. Links approved applications to courses, allowing many-to-one relationships.

- **Feedback**  
  Captures end-of-term performance evaluations submitted by instructors. Includes rating scores, comments, and submission dates.

- **Document**  
  Stores uploaded files such as résumés and transcripts tied to student profiles for application purposes.

- **Notification**  
  Delivers system alerts and updates to users (e.g., application status, request approvals).

- **DiscussionBoard / Message**  
  Supports communication among users—especially between instructors, schedulers, and TAs—for collaboration and clarification.

### Why This Modeling Works

The data model is:
- **Modular and normalized**, ensuring clean separation of responsibilities.
- **Role-specific**, allowing customized workflows for students, instructors, and schedulers.
- **Relationally consistent**, supporting clear links between requests, applications, assignments, and feedback.
- **Scalable and extensible**, with optional modules like messaging and notifications.
- **Trackable**, using timestamps and status fields to support historical and audit needs.

This foundation supports efficient, transparent TA allocation and long-term management capabilities.

![Please view images folder](images/Database_Design.png)

## Data Flow Diagram (Level 0/Level 1)

### Data flow diagram level 0
![Please view images folder](images/TA-allocation-and-Management-level-0.png)
#### Overview

This Level 0 diagram represents the context-level Data Flow Diagram (DFD) of the **TA Allocation and Management System**. It outlines the main external entities interacting with the system, the major data flows, and the core system functionality at a high level.

#### External Entities

- **TA/Applicant**
  - Interacts with the system to:
    - Register an account
    - Login/Logout
    - Request a job
    - Verify email
    - Receive notifications and analytics

- **Instructor**
  - Interacts with the system to:
    - Request a TA
    - Import/export data
    - Verify email
    - Receive notifications and analytics

#### Main System Process

- **Process 0: TA Allocation and Management System**
  - Acts as the central process that handles communication between the TA/Applicant and the Instructor.
  - Manages account registration, email verification, job and TA requests, data import/export, and notifications.

#### Data Flows

- **From TA/Applicant to System:**
  - Register account
  - Login
  - Request Job
  - Logout
  - Email Verification

- **From System to TA/Applicant:**
  - Verified Email
  - Notifications
  - Analytics

- **From Instructor to System:**
  - Request TA
  - Email Verification
  - Import

- **From System to Instructor:**
  - Verified Email
  - Notifications
  - Export
  - Analytics

### Data flow diagram level 1
![Please view images folder](images/TA-allocation-and-Management-dfd-level-1.png)
#### Overview

This Level 1 Data Flow Diagram introduces **process-level granularity** and an additional messaging feature. It shows the flow of data between internal processes, external entities (TA/Applicant, Instructor, Admin), data stores, and a newly added forum system.

---

#### External Entities

- **TA/Applicant**
  - Registers and logs into the system
  - Sends and receives messages
  - Resets password, views analytics, and receives alerts
  - Interacts with TA scheduling and course information

- **Instructor**
  - Logs in/out
  - Imports/exports data
  - Requests TA analytics and receives alerts
  - Sends and receives messages via the messaging system

- **Admin**
  - Registers instructors
  - Sends system-wide notification changes
  - Interacts with the forum/message system

---

#### Internal Processes

| ID  | Process Name          | Description |
|-----|------------------------|-------------|
| 1   | Creating Account       | Handles user registration and email verification |
| 2   | Login                  | Manages authentication via JWT |
| 3   | Forgot Password        | Allows users to reset passwords |
| 4   | Logout                 | Ends user sessions |
| 5   | Alerts                 | Sends and updates notifications to users |
| 6   | Analytics              | Provides TA-related performance and assignment data |
| 7   | Import CSV             | Enables instructors to import course or TA data |
| 8   | Export CSV             | Enables instructors to export data |
| 9   | Course Schedule        | Displays TA allocation and schedules |
| 10  | Register Instructor    | Admin registers new instructors |
| 11  | Process Message        | Handles message exchange via the forum system |

---

#### Data Stores

- **D1: User Database**  
  Stores user credentials and profile information.

- **D2: Analytic Database**  
  Holds TA performance data and other analytics.

- **D3: Instructor Database**  
  Maintains instructor registration and account info.

- **D4: Forum Database**  
  New addition for managing messages exchanged between users and Admins.

---

#### System Interactions

- **TA Scheduler**  
  External system that assists with allocating TAs based on course needs.

- **Forum System (D4)**  
  Introduced to facilitate message exchange between users and Admin.

---

#### Data Flows

- **TA/Applicants and Instructors**:
  - Login, Logout, Register, Reset Password
  - Send/receive messages (via Process 11)
  - Receive Alerts
  - View Analytics
  - Import/Export data (Instructors)

- **Admin**:
  - Registers instructors
  - Sends notifications and messages

- **System**:
  - Inter-process communication connects internal logic to databases and scheduling services.

## User Interface (UI) Design

The team is required to put forward a series of UI mock-ups that will be used as starting points for the design of the system   They can be minimal but the team will need to  have at least made some choices about the interaction flow of the application.  You should consider the different major aspects of user interactions and develop UI mockups for those (think about the different features/use cases and what pages are needed; you will have a number most likely).  Additionally, create a diagram to explain the navigation flow for the MVP  prototype (and any alternate flows).  When considering your UI, think about usability, accessibility, desktop and mobile uses.  As a team, you will need to discuss design choices for the system.
