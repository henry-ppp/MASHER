# Authentication System Documentation

## Overview
The authentication system is built using Next.js and implements a secure, multi-step authentication flow with email verification. The system includes login, registration, password reset, and email verification functionalities.

## Features

### 1. Login
- Email and password-based authentication
- Remember me functionality
- Error handling for invalid credentials
- Secure session management

### 2. Registration
- UBC email validation
- Email verification via OTP
- Password strength requirements
- Duplicate account prevention

### 3. Password Reset
- Secure password reset flow
- Email verification via OTP
- Password confirmation
- Success/error feedback

### 4. Email Verification
- 6-digit OTP verification
- 5-minute expiration timer
- Resend OTP functionality
- Secure verification process

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `POST /api/auth/send-otp` - Send verification code
- `POST /api/auth/verify-otp` - Verify OTP
- `POST /api/auth/reset-password` - Reset password

## Testing

### Test Structure
All authentication tests are located in `src/tests/auth/` and include:

1. `login.spec.tsx`
   - Form rendering
   - Successful login
   - Error handling

2. `signup.spec.tsx`
   - Email verification
   - Error handling
   - Form validation

3. `forgot-password.spec.tsx`
   - Password reset request
   - OTP verification
   - Error handling

### Test Setup
- Uses Vitest for testing
- React Testing Library for component testing
- Mock implementations for:
  - Next.js router
  - Fetch API
  - Authentication services

### Running Tests
```bash
# Run all tests
npm test

# Run specific test file
npm test:watch
```

## Security Features

1. **Email Verification**
   - OTP-based verification
   - Time-limited codes
   - Rate limiting

2. **Password Security**
   - Secure password hashing
   - Password strength requirements
   - Protection against brute force

3. **Session Management**
   - Secure session tokens
   - Remember me functionality
   - Automatic session expiration

## UI Components

1. **Login Form**
   - Email input
   - Password input
   - Remember me checkbox
   - Error/success messages

2. **Registration Form**
   - UBC email validation
   - Password requirements
   - OTP verification popup

3. **Password Reset**
   - Email input
   - OTP verification
   - New password form
   - Success/error feedback

## Error Handling

1. **Form Validation**
   - Email format validation
   - Password strength requirements
   - Required field validation

2. **API Errors**
   - Invalid credentials
   - Network errors
   - Server errors
   - Rate limiting

3. **User Feedback**
   - Clear error messages
   - Success notifications
   - Loading states
