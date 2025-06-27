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
- [ ] Validate that all text inputs only contain allowed characters (e.g., letters, numbers, and basic punctuation; no HTML or code)
- [ ] Sanitize all free-text inputs by removing or escaping HTML tags and scripts to prevent XSS or injection attacks
      _Example: Reject inputs with HTML tags or scripts (e.g., <script>alert('XSS')</script>) and allow only letters, numbers, and basic punctuation in fields like “Skills” or “Qualifications”._

## 2. Domain & Term Preferences

- [ ] Ensure that no domain can be picked more than once

## 3. Weekly Availability

- [ ] Only allow valid time slots to be selected
- [ ] Prevent overlapping or duplicate time slot entries
- [ ] Store availability securely and associate with the correct user

## 4. Previous Experience

- [ ] Limit length of text fields (e.g summary <= 250 characters, skills <= 100 characters, qualifications <= 150 characters)
- [ ] Validate that all text inputs only contain allowed characters (e.g., letters, numbers, and basic punctuation; no HTML or code)
- [ ] Sanitize all free-text inputs by removing or escaping HTML tags and scripts to prevent XSS or injection attacks

## 5. Academic Profile
- [ ] Validate that GPA is a decimal value up to two decimal places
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
