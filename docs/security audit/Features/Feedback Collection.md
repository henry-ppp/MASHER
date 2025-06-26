# Security Audit: Feedback Collection & History Storage

## Feature Overview

This feature enables instructors to submit end-of-term feedback for TAs, including ratings and comments. The system stores feedback history for future reference and allocation decisions. It includes structured rubrics, free-text comments, and searchable feedback history.

## ✅ Feedback Collection Security Checklist

### 🔒 Basic Feedback Security

Protect feedback submission and storage:

- [ ] Validate all feedback form inputs using input validation libraries to prevent XSS and injection attacks
- [ ] Restrict feedback access to only instructors who are officially assigned to the specific course (verified against faculty database)
- [ ] Prevent feedback modifications after submission deadline by implementing immutable feedback records with submission timestamps
- [ ] Store feedback data in encrypted database tables using AES-256 encryption with proper access controls
- [ ] Sanitize all free-text comments using libraries like DOMPurify to remove any HTML/JavaScript content

### 📊 Rating System Security

Ensure rating integrity and prevent manipulation:

- [ ] Validate rating scores to ensure they fall within the allowed range (e.g. 1-5 scale) and reject any out-of-range values
- [ ] Prevent duplicate feedback submissions by implementing unique constraints on instructor-TA-course combinations
- [ ] Store numerical ratings in encrypted fields and implement checksums to detect any unauthorized modifications
- [ ] Validate all rubric scores to ensure they match the predefined rubric structure and weightings

### 🔍 Search & History

Protect feedback history and search functionality:

- [ ] Limit search access to only authorized users (instructors can only search their own feedback, admins can search all)
- [ ] Store historical feedback data in encrypted archives with automatic backup and retention policies (e.g. 7 years minimum)
- [ ] Log all feedback views with user ID, timestamp, and which feedback records were accessed for audit purposes
- [ ] Sanitize search query inputs to prevent SQL injection and implement query timeouts of 10 seconds maximum
- [ ] Control export permissions by requiring explicit approval for feedback data exports and implementing watermarks

### 👥 Access Control

Manage feedback visibility and permissions:

- [ ] Restrict feedback viewing to appropriate roles using row-level security (instructors see their own feedback, TAs see feedback about themselves, admins see all)
- [ ] Implement permission checks on every feedback access request with server-side validation
- [ ] Control feedback aggregation access by ensuring only authorized users can view department-wide or system-wide statistics
- [ ] Protect individual feedback privacy by anonymizing feedback in aggregate reports and implementing minimum group sizes
- [ ] Validate user roles before allowing any feedback operations using middleware authentication checks

---

## Security Risks & Mitigations

### Critical Risks

1. **Unauthorized Feedback Access**

   - Risk: Unauthorized users viewing sensitive feedback about TAs or instructors
   - Mitigation: Implement strict role-based access control with row-level security
   - Implementation: Use middleware to verify user permissions and filter feedback data based on user role and relationships

2. **Feedback Data Manipulation**

   - Risk: Malicious modification of feedback scores, comments, or submission timestamps
   - Mitigation: Implement immutable feedback records, input validation, and data integrity checks
   - Implementation: Use database constraints, checksums, and audit logging to detect and prevent unauthorized changes

3. **Privacy Breach Through Aggregation**

   - Risk: Reverse engineering individual feedback from aggregated statistics or search results
   - Mitigation: Implement minimum aggregation thresholds and data anonymization techniques
   - Implementation: Require minimum group sizes of 5+ for any aggregated feedback statistics and anonymize individual identifiers

4. **Cross-Site Scripting in Feedback Comments**

   - Risk: Malicious scripts being executed through feedback comments or search results
   - Mitigation: Input sanitization, output encoding, and Content Security Policy implementation
   - Implementation: Sanitize all user inputs using DOMPurify, encode all output data, and implement CSP headers

---

> 🛡️ BONUS Security Measures:
>
> - [ ] Implement feedback data anonymization for feedback older than 3 years
> - [ ] Add IP-based access controls for feedback submission and viewing endpoints
> - [ ] Set up automated alerts for unusual feedback submission patterns (e.g., bulk submissions)
> - [ ] Implement advanced feedback analytics with machine learning for anomaly detection
> - [ ] Add multi-factor authentication for feedback submission by high-profile instructors
> - [ ] Create comprehensive feedback audit trails with immutable logging and blockchain-style verification
> - [ ] Implement advanced search security with query complexity limits and result filtering
> - [ ] Add feedback data classification labels (Confidential, Internal, Public) for different feedback types
> - [ ] Run regular security scans and penetration testing on feedback endpoints
> - [ ] Implement feedback data retention policies with automatic archival and deletion
> - [ ] Protect statistical analysis by aggregating ratings only when minimum thresholds are met (e.g., minimum 3 feedback entries)


## Additional Notes

- All feedback access must be logged with user ID, timestamp, feedback ID, and action performed
- Implement data classification labels (Confidential, Internal, Public) for different types of feedback
- Regular review and update of feedback libraries, frameworks, and dependencies
- Maintain documentation of feedback access control policies and data retention procedures
- Conduct quarterly security audits of feedback access patterns and permission assignments
- Implement automated testing for feedback security measures in CI/CD pipeline

---

By implementing these security measures and regularly reviewing this checklist, we can maintain a secure feedback collection system that protects sensitive information while providing valuable insights for TA allocation decisions.
