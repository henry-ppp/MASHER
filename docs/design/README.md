# System Design

## Introduction

This file is the design document for TA Allocation and Management System which covers architecture design, use case models, database design, level 0 and level 1 data flow diagram along with the UI design of the system. The goal of the TA allocation and Management System, which is a web application, is to create a simpler and more effective method for the allocation of TAs to courses and the management of those TAs as well. The system will also deal with TA feedback. The allocation and management is conducted by the CMPS department which will require the TA scheduler and staff to be able to receive up to date information on professor needs, courses, and past data on previous allocations. This system addresses widespread concerns about the inefficiency of the current process—professors often struggle to find suitable TAs, and students face confusion about application timelines and procedures. Overall, the new system aims to make TA allocation more transparent, accessible, and efficient for all parties involved.


Start each section with a lead-in, detailing what it is.  Also, do not just have a collection of images.   Each diagram must be explained clearly. **Do not assume that the reader understands the intentions of your designs**.

## System Architecture Design
![Architecture diagram](image/architecture-design-diagram.png)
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

Extending from your requirements, the team will need to develop a set of usage scenarios for each user group documented as properly dressed use cases  (including diagrams following the UML syntax and descriptions as presented in class).   You may also want to include journey lines with some use cases. 

[View TA Allocation Use Cases](./ta_allocation_use_cases.md)

### UML diagram
![alt text](images/TA-allocation-and-Management-UML-diagram.png)

## Database Design 

Provide an ER diagram of the entities and relationships you anticipate having in your system (this will most likely change, but you need a starting point).  In a few sentences, explain why the data is modelled this way and what is the purpose of each table/attribute.  For this part, you only need to have ONE diagram and an explanation.

## Data Flow Diagram (Level 0/Level 1)

The team is required to create comprehensive Level 0 and Level 1 Data Flow Diagrams (DFDs) to visually represent the system’s data flow, including key processes, data stores, and data movements.  The deliverables will include a high-level context diagram, a detailed Level 1 DFD, and supporting documentation to facilitate the understanding of data movement within the system.   Remember that within a L1 DFD, the same general level of abstraction should apply to all processes (review 310 notes for guidance),
### Data flow diagram level 0
![alt text](images/TA-allocation-and-Management-level-0.png)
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

#### ⚙️ Main System Process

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
![alt text](images/TA-allocation-and-Management-dfd-level-1.png)
#### Overview

This Level 1 Data Flow Diagram expands on the Level 0 context by detailing the internal processes of the **TA Allocation and Management System**, showing sub-processes, data stores, and interactions between users (TA/Applicants, Instructors, Admin) and the system components.

#### External Entities

- **TA/Applicant**
  - Registers account
  - Requests and provides information
  - Verifies email
  - Interacts with login, logout, password recovery, alerts, and analytics modules

- **Instructor**
  - Logs in and logs out
  - Requests access to analytics
  - Receives notifications
  - Imports/exports CSV data

- **Admin**
  - Manages instructor registration
  - Issues notification changes

#### Internal Processes

| No. | Process Name         | Description |
|-----|----------------------|-------------|
| 1   | Creating Account     | Handles registration and email verification |
| 2   | Login                | Validates JWT tokens for secure access |
| 3   | Forgot Password      | Manages password reset requests |
| 4   | Logout               | Terminates sessions |
| 5   | Alerts               | Sends notifications and handles notification change requests |
| 6   | Analytics            | Provides TA analytics to users |
| 7   | Import CSV           | Allows instructors to import TA data |
| 8   | Export CSV           | Allows instructors to export TA data |
| 9   | Course Schedule      | Provides scheduling information related to TA allocation |

#### Data Stores

- **D1: User Database**  
  Stores TA/applicant information and login credentials.

- **D2: Analytic Database**  
  Stores and serves TA-related analytics.

- **D3: Instructor Database**  
  Contains instructor details, used during registration and access control.

####  Interactions with External Systems

- **TA Scheduler**  
  Interfaces with the system to handle TA allocation data based on scheduling needs.

####  Data Flows

- **Data exchange** between users and internal processes (e.g., login requests, password reset, analytics requests)
- **Storage updates** in databases following user actions (e.g., registration, imports/exports)
- **Notifications** managed and routed via the Alerts module
- **Course schedule and TA allocation** are handled through integration with the TA Scheduler and internal logic

## User Interface (UI) Design

The team is required to put forward a series of UI mock-ups that will be used as starting points for the design of the system   They can be minimal but the team will need to  have at least made some choices about the interaction flow of the application.  You should consider the different major aspects of user interactions and develop UI mockups for those (think about the different features/use cases and what pages are needed; you will have a number most likely).  Additionally, create a diagram to explain the navigation flow for the MVP  prototype (and any alternate flows).  When considering your UI, think about usability, accessibility, desktop and mobile uses.  As a team, you will need to discuss design choices for the system.
