# Audit Logging Implementation Roadmap

## 🎯 **Phase 1: Authentication & Security (COMPLETED ✅)**

### **1.1 Authentication APIs** `src/app/api/auth/`

**Priority: CRITICAL** - Security-sensitive operations

#### **Login/Logout Tracking**

- [x] `login/route.ts` - Track successful/failed login attempts

  - Action: "LOGIN*SUCCESS" / "LOGIN_FAILED*\*" (7 different failure types)
  - Target: "user_authentication"
  - Details: IP address, user agent, success/failure reason

- [x] `logout/route.ts` - Track logout events
  - Action: "LOGOUT*SUCCESS" / "LOGOUT_FAILED*\*" (5 different failure types)
  - Target: "user_session"
  - Details: JWT token validation, session termination

#### **Account Management**

- [x] `register/route.ts` - Track new user registrations

  - Action: "REGISTER*SUCCESS" / "REGISTER_FAILED*\*" (3 critical failure types)
  - Target: "user_registration"
  - Details: Registration method, email verification status

- [x] `send-otp/route.ts` - Track OTP sending

  - Action: "OTP_SENT"
  - Target: "otp_verification" / "password_reset"
  - Details: Email verification, password reset requests

- [x] `verify-otp/route.ts` - Track OTP verification

  - Action: "OTP_VERIFIED" / "OTP_FAILED" / "OTP_EXPIRED"
  - Target: "otp_verification"
  - Details: Verification method, success/failure

- [x] `forgot-password/route.ts` - Track password reset requests

  - Action: "OTP_SENT" (password reset flow)
  - Target: "password_reset"
  - Details: Reset method, email sent

- [x] `reset-password/route.ts` - Track password changes
  - Action: "PASSWORD_RESET_COMPLETE"
  - Target: "user_password"
  - Details: Reset method, success/failure

### **1.2 User Profile Management**

- [ ] `profile/route.ts` - Track profile updates
  - Action: "PROFILE_UPDATE"
  - Target: "user_profile"
  - Details: Fields changed, before/after states

---

## 🎯 **Phase 2: Core Business Logic (HIGH PRIORITY - NEXT FOCUS)**

### **2.1 TA Assignment System** `src/app/api/ta-assigning/`

**Priority: CRITICAL** - Explicitly mentioned in FR8.3 requirements (assignments)

- [x] `assign/route.ts` - Track TA assignments

  - Action: "TA_ASSIGNMENT_CREATE" / "TA_ASSIGNMENT_UPDATE" / "TA_ASSIGNMENT_REMOVE"
  - Target: "ta_assignment"
  - Details: Assignment criteria, workload distribution, course context

- [x] `[courseId]/route.ts` - Track course-specific assignments
  - Action: "TA_COURSE_ASSIGNMENT_VIEW" / "TA_COURSE_ASSIGNMENT_MODIFY"
  - Target: "ta_course_assignment"
  - Details: Course-specific assignment changes, TA workload

### **2.2 TA Workflow** `src/app/api/ta-workflow/`

**Priority: HIGH** - Core application functionality

- [x] `check-submitted-application/route.ts`

  - Action: "TA_APPLICATION_CHECK"
  - Target: "ta_application"
  - Details: Application status, reviewer

- [x] `submit-application/route.ts`
  - Action: "TA_APPLICATION_SUBMIT"
  - Target: "ta_application"
  - Details: Application data, submission timestamp

### **2.3 Course Management** `src/app/api/courses/`

**Priority: MEDIUM** - Academic data integrity (lower priority than assignments)

- [ ] `available/route.ts` - Track course availability checks
  - Action: "COURSE_AVAILABILITY_CHECK"
  - Target: "course_availability"
  - Details: Search criteria, results count

### **2.4 Calendar Operations** `src/app/api/calendar/`

**Priority: LOW** - Scheduling data (not mentioned in core requirements)

- [ ] `events/route.ts` - Track event creation/modification

  - Action: "CALENDAR_EVENT_CREATE" / "CALENDAR_EVENT_UPDATE"
  - Target: "calendar_event"
  - Details: Event type, participants, scheduling conflicts

- [ ] `meetings/route.ts` - Track meeting operations
  - Action: "MEETING_CREATE" / "MEETING_UPDATE" / "MEETING_DELETE"
  - Target: "meeting"
  - Details: Meeting type, attendees, duration

---

## 🎯 **Phase 3: Administrative Functions (LOW PRIORITY)**

### **3.1 Admin Operations** `src/app/api/admin/`

**Priority: LOW** - Administrative oversight (not core requirements)

- [ ] `users/route.ts` - Track user management

  - Action: "USER_UPDATE" / "USER_DELETE" / "USER_ROLE_CHANGE"
  - Target: "user_management"
  - Details: Role changes, permission updates

- [ ] `courses/route.ts` - Track course administration

  - Action: "COURSE_CREATE" / "COURSE_UPDATE" / "COURSE_DELETE"
  - Target: "course_administration"
  - Details: Course data, enrollment limits

- [ ] `instructors/route.ts` - Track instructor assignments
  - Action: "INSTRUCTOR_ASSIGN" / "INSTRUCTOR_REMOVE"
  - Target: "instructor_assignment"
  - Details: Course assignments, workload changes

### **3.2 Profile Management** `src/app/api/profile/`

**Priority: LOW** - User data changes (not core requirements)

- [ ] `route.ts` - Track profile updates
  - Action: "PROFILE_UPDATE"
  - Target: "user_profile"
  - Details: Fields changed, before/after states

---

## 🎯 **Phase 4: Data Export & Import (LOWEST PRIORITY)**

### **4.1 Export Operations** `src/app/api/export-csv/`

**Priority: LOWEST** - Data access tracking (not core requirements)

- [ ] `all/route.ts` - Track data exports
  - Action: "DATA_EXPORT"
  - Target: "data_export"
  - Details: Export type, record count, export format

### **4.2 Seed Operations** `src/app/api/seed/`

**Priority: LOWEST** - Development operations (not production requirements)

- [ ] `route.ts` - Track database seeding
  - Action: "DATABASE_SEED"
  - Target: "database_seed"
  - Details: Seed type, record count, environment

---

## 🎯 **Phase 5: Advanced Features (FUTURE)**

### **5.1 Performance Monitoring**

- [ ] Track API response times
- [ ] Monitor database query performance
- [ ] Log system resource usage

### **5.2 Security Enhancements**

- [ ] Track suspicious activity patterns
- [ ] Monitor failed authentication attempts
- [ ] Log data access patterns

### **5.3 Compliance & Reporting**

- [ ] Generate audit reports
- [ ] Export audit logs for compliance
- [ ] Create audit dashboards

---

## 🛠 **Implementation Guidelines**

### **Wrapper Function Usage:**

```typescript
// For simple operations
await withSimpleAuditLog(
  () => performOperation(),
  user,
  "OPERATION_NAME",
  "target_entity"
);

// For operations with before/after states
await withDbAuditLog(
  () => performOperation(),
  user,
  "OPERATION_NAME",
  "target_entity",
  beforeState,
  afterState
);
```

### **Action Naming Convention:**

- Use UPPERCASE with underscores
- Be specific: `USER_LOGIN_SUCCESS` not just `LOGIN`
- Include entity: `COURSE_CREATE` not just `CREATE`

### **Target Naming Convention:**

- Use lowercase with underscores
- Be specific: `user_authentication` not just `user`
- Include context: `ta_assignment_course_123`

### **Testing Strategy:**

1. **Unit Tests** - Test wrapper functions in isolation
2. **Integration Tests** - Test audit logging with real API calls
3. **End-to-End Tests** - Verify audit logs appear in admin interface

---

## 📊 **Progress Tracking**

### **Phase 1: Authentication & Security (COMPLETED ✅)**

- [x] Login/Logout (2 endpoints) - **COMPLETED**
- [x] Account Management (6 endpoints) - **COMPLETED**
- [ ] Profile Management (1 endpoint) - **MOVED TO PHASE 3**
      **Total: 8/8 endpoints completed**

### **Phase 2: Core Business Logic (NEXT FOCUS)**

- [ ] TA Assignment System (2 endpoints) - **CRITICAL PRIORITY**
- [ ] TA Workflow (2 endpoints) - **HIGH PRIORITY**
- [ ] Course Management (1 endpoint) - **MEDIUM PRIORITY**
- [ ] Calendar Operations (2 endpoints) - **LOW PRIORITY**
      **Total: 0/7 endpoints completed**

### **Phase 3: Administrative Functions**

- [ ] Admin Operations (3 endpoints) - **LOW PRIORITY**
- [ ] Profile Management (1 endpoint) - **LOW PRIORITY**
      **Total: 0/4 endpoints completed**

### **Phase 4: Data Operations**

- [ ] Export Operations (1 endpoint) - **LOWEST PRIORITY**
- [ ] Seed Operations (1 endpoint) - **LOWEST PRIORITY**
      **Total: 0/2 endpoints completed**

**Overall Progress: 8/21 endpoints completed (38%)**

---

## 🚀 **Next Steps**

1. **✅ Phase 1 COMPLETED** - Authentication & Security audit logging implemented
2. **🎯 Focus on Phase 2** - TA Assignment System (CRITICAL - explicitly mentioned in FR8.3)
3. **Implement one endpoint at a time** - Start with `/api/ta-assigning/assign`
4. **Update this roadmap** - Mark completed items and add new discoveries
5. **Create integration tests** - Ensure audit logs are properly generated
6. **Monitor performance** - Ensure audit logging doesn't impact user experience

---

**Last Updated:** 2025-07-28
**Status:** Phase 1 completed, ready for Phase 2 (TA Assignment System)
