# Authentication Tests Overview

This document describes the **integration tests** for the authentication system, located in `src/tests/backend/auth`. These tests verify that user authentication, registration, and session management work correctly across the application.

## What is tested here?

- **User Registration:**  
  Tests the signup process, email verification, and user account creation.
- **User Login:**  
  Verifies login functionality, password validation, and session creation.
- **Password Reset:**  
  Tests the forgot password flow and password reset functionality.
- **OTP Verification:**  
  Ensures one-time password verification works for email verification and login.
- **Session Management:**  
  Verifies that user sessions are handled correctly and securely.
- **Error Handling:**  
  Tests authentication error scenarios and proper error responses.

## Test Files

- `forgot-password.spec.tsx` — Tests the password reset functionality and email sending.
- `login.spec.tsx` — Tests user login, form validation, and authentication flow.
- `signup.spec.tsx` — Tests user registration, email verification, and account creation.
- `verify-otp.spec.tsx` — Tests OTP verification for various authentication scenarios.

## Typical Test Structure

Each authentication test usually:
- Sets up mock user data and authentication state.
- Simulates user interactions with login/registration forms.
- Verifies API responses and database state changes.
- Tests error conditions (invalid credentials, expired tokens, etc.).
- Checks that authentication tokens and sessions are handled correctly.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/backend/auth
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests may require specific environment variables (JWT_SECRET, email configuration) and may interact with external services for email verification.
