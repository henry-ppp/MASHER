# 🛡️ OWASP Top 10 & Secure Design Summary for TA Allocation System (Work in progress)

## Overview
This document summarizes key security lessons and actionable steps from our discussion to help secure the TA Allocation System, both during development and long after it’s deployed.
_Navigate to the features folder for specific security concerns._
---

### 4. Insecure Design
**Definition**: Application is architected without considering how attackers could exploit workflows or misuse features.

**Examples in Our System**:
- No access control enforcement on backend (e.g., students modifying roles).
- Instructors able to assign TAs to any course.
- Frontend-only restrictions (e.g., hiding admin buttons with CSS).
- Long-lived sessions without expiration.

**Fix**: Threat model each user journey. Always enforce logic on the backend. Apply “secure-by-design” principles from the start.

---

#### 4.1 How Insecure Design Relates to OWASP Top 10
Insecure design is the *root cause* of many other vulnerabilities:
- Broken Access Control → No server-side role checks
- Cryptographic Failures → No encryption or expired JWTs
- Injection → No input validation or raw SQL usage
- Security Misconfiguration → Debug mode, default creds
- Vulnerable Components → Outdated dependencies
- Logging Failures → Insecure logs or missing alerts

---

### 5. Security Misconfiguration
**Definition**: Using insecure defaults or exposing dev-only features in production.

**Examples**:
- Leaving default admin password (`admin:admin`)
- Debug mode (`DEBUG=true`) exposed publicly
- No HTTPS, no HTTP headers, or unrestricted admin pages

**Fix**: Prepare a secure deployment checklist. Disable all dev-only settings before pushing to production.

---

### 6. Vulnerable and Outdated Components
**Definition**: Using libraries or tools with known security flaws.

**Example**:
- Using `jsonwebtoken@8.5.1`, which lets attackers bypass signature verification using `"alg": "none"`.

**Fix**:
- Run `npm audit`, `npm outdated`, and use tools like `Snyk` or `Dependabot`.
- Always test after updates. Avoid blind `audit fix` in production.

---

#### 6.1 Long-Term Maintenance and Security Decay
**Reality**: In 2–3 years, today's secure dependencies may become vulnerabilities if unmaintained.

**Risks**:
- Deprecated functions
- New CVEs found in current packages
- Compatibility issues when updating old packages later

---

#### 6.2 How to Future-Proof the System

#### ✅ Automate Monitoring
- Enable GitHub Dependabot or use `Snyk` in CI
- Run `npm audit` every 3–6 months

#### ✅ Leave a `SECURITY.md` with Instructions:
```md
## Maintenance Instructions
1. Run `npm audit` regularly to detect vulnerabilities.
2. Run `npm update` or `npm-check-updates` locally — do not apply updates blindly to production.
3. Test all major flows before redeployment.
4. Review changelogs for `express`, `jsonwebtoken`, `next`, etc.
5. Sunset policy: This project is no longer actively maintained after [insert date].
