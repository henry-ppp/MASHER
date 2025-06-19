# 🛡️ OWASP Top 10 & Secure Design Summary for TA Allocation System

## Overview

This document summarizes the OWASP Top 10 security risks, provides a brief description of each, and references specific features of the TA Allocation System that are relevant to each risk. This mapping helps ensure that security is considered throughout the development of all planned features.

---

## OWASP Top 10 with Project Feature References

### 1. Broken Access Control (A01:2021)

**Description:** Failure to restrict what authenticated users are allowed to do, leading to unauthorized access or privilege escalation.
**Relevant Features:**

- Role-Based Authentication & Access Control (MVP): Ensuring only authorized users can access admin, instructor, or student functions.
- Admin Mode: Restricting access to global settings and user management.
- Analytics & Reporting: Preventing unauthorized report access.

### 2. Cryptographic Failures (A02:2021)

**Description:** Inadequate protection of data in transit or at rest, such as weak encryption or improper key management.
**Relevant Features:**

- Password storage (bcrypt hashing)
- HTTPS enforcement for all web traffic
- Secure storage of uploaded documents and sensitive exports

### 3. Injection (A03:2021)

**Description:** Unsanitized input is sent to interpreters (e.g., SQL, OS, or CSV), leading to data leaks or system compromise.
**Relevant Features:**

- Instructor Request Module: Preventing SQL injection in forms
- Data Import/Export: Sanitizing CSV and file uploads
- Notifications & Alerts: Preventing email/SMS header injection

### 4. Insecure Design (A04:2021)

**Description:** Flaws in design that fail to anticipate security threats, such as missing threat modeling or insecure workflows.
**Relevant Features:**

- Drag-and-Drop Scheduling UI: Ensuring server-side validation of assignments
- Feedback & Performance Tracking: Preventing unauthorized feedback submission
- All user journeys: Threat modeling and secure-by-design principles

### 5. Security Misconfiguration (A05:2021)

**Description:** Insecure default settings, incomplete configurations, or unnecessary features enabled in production.
**Relevant Features:**

- File Upload Features: Restricting file types and storage locations
- Environment setup: Disabling debug mode, enforcing secure headers
- Docker/CI/CD: Securing deployment pipelines

### 6. Vulnerable and Outdated Components (A06:2021)

**Description:** Use of libraries, frameworks, or components with known vulnerabilities.
**Relevant Features:**

- Dependency management: Regular `npm audit`, Dependabot/Snyk integration
- Backend/Frontend stack: Keeping Next.js, Prisma, and other dependencies up to date

### 7. Identification and Authentication Failures (A07:2021)

**Description:** Weak authentication mechanisms, session management flaws, or improper credential handling.
**Relevant Features:**

- Login/Registration: Enforcing strong password policies and email verification
- Session management: Secure JWT handling and session expiration
- Password reset: Secure, time-limited reset links

### 8. Software and Data Integrity Failures (A08:2021)

**Description:** Failure to verify the integrity of software or data, such as unsigned updates or untrusted plugins.
**Relevant Features:**

- Import/Export Reporting: Validating file integrity and format
- CI/CD: Verifying build artifacts and deployment scripts

### 9. Security Logging and Monitoring Failures (A09:2021)

**Description:** Lack of sufficient logging, monitoring, or alerting to detect and respond to security incidents.
**Relevant Features:**

- Audit Trails & Reporting: Logging all critical actions (e.g., role changes, data exports)
- Monitoring: Setting up error and security alerts

### 10. Server-Side Request Forgery (SSRF) (A10:2021)

**Description:** The server is tricked into making requests to unintended locations, potentially exposing internal systems.
**Relevant Features:**

- File Uploads and Imports: Validating and restricting external URLs
- Admin tools: Preventing misuse of any server-side integrations

---

## Summary Table

| OWASP Top 10 Risk                      | Example Features Impacted                   |
| -------------------------------------- | ------------------------------------------- |
| Broken Access Control                  | Role-Based Auth, Admin Mode, Analytics      |
| Cryptographic Failures                 | Passwords, HTTPS, File Storage              |
| Injection                              | Request Forms, Import/Export, Notifications |
| Insecure Design                        | Scheduling UI, Feedback, All Workflows      |
| Security Misconfiguration              | File Uploads, Env Setup, CI/CD              |
| Vulnerable Components                  | Dependency Management, Stack Updates        |
| Identification/Authentication Failures | Login, Session, Password Reset              |
| Data Integrity Failures                | Import/Export, CI/CD                        |
| Logging/Monitoring Failures            | Audit Trails, Monitoring                    |
| SSRF                                   | File Uploads, Admin Tools                   |

---

By referencing the OWASP Top 10 throughout our design and implementation, we ensure that each planned feature is developed with security as a core requirement.
