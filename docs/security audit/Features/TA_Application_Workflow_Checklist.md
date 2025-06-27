# 📝 TA Application Workflow Security & Data Integrity Checklist

This checklist covers essential security and data integrity measures for each step of the TA application workflow. Follow these guidelines to ensure safe, reliable, and compliant handling of applicant data.

---

## 1. Basic Information

- [ ] Validate all fields for correct format and length:
  - First/Last Name: letters only, max 20 characters
  - Student Number: numbers only, max 10 digits
  - Email: must match UBC email format
  - Phone: valid phone number format
  - Apply similar rules for other fields as appropriate
- [ ] Mask or encrypt sensitive data (student number, contact info) in storage
- [ ] Prevent duplicate student numbers or emails
- [ ] Sanitize all inputs to prevent XSS/injection

## 2. Domain & Term Preferences

- [ ] Validate that domain preferences are unique and from allowed options
- [ ] Ensure term selection is from valid, current/future terms
- [ ] Prevent submission if required fields are missing

## 3. Weekly Availability

- [ ] Only allow valid time slots to be selected
- [ ] Prevent overlapping or duplicate time slot entries
- [ ] Store availability securely and associate with the correct user

## 4. Previous Experience

- [ ] Limit length of text fields (summary, skills, qualifications)
- [ ] Sanitize all free-text inputs to prevent XSS/injection
- [ ] Optionally, validate skills against a known list

## 5. Academic Profile

- [ ] Require valid program level, year standing, and major
- [ ] Validate GPA is within allowed range (e.g., 0.0–4.33)
- [ ] Prevent submission if required academic info is missing

## 6. General Workflow

- [ ] Require authentication before starting/submitting application
- [ ] Allow users to save drafts securely (drafts should be private)
- [ ] Log all application submissions and edits with user ID and timestamp
- [ ] Prevent editing after final submission or after deadline
- [ ] Provide clear error messages without exposing system details
- [ ] Use HTTPS for all data transmission

---

By following this checklist, you help ensure the TA application process is secure, reliable, and protects both user data and system integrity.
