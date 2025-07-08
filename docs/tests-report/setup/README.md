# Setup Tests Overview

This document describes the **setup and utility tests** for the testing environment, located in `src/tests/setup`. These files are responsible for configuring, initializing, and supporting the test suite, ensuring that all tests run in a consistent and isolated environment.

## What is included here?

- **Global Test Setup:**  
  Scripts that run before all tests to set up the environment, apply database migrations, and seed data if necessary.
- **Test Environment Utilities:**  
  Helper functions and utilities for mocking, database connections, and authentication during tests.
- **Mock Implementations:**  
  Files that mock browser APIs or other dependencies to enable testing in a Node.js environment.
- **Authentication Helpers:**  
  Utilities for simulating user authentication and authorization in tests.

## Test/Utility Files

- `globalSetup.ts` — Runs before all tests; applies database migrations and prepares the test environment.
- `setup.ts` — General setup for the test suite, such as configuring test libraries or global mocks.
- `dbTestEnv.ts` — Sets up and tears down the test database environment, including transactions and rollbacks.
- `auth.ts` — Provides authentication helpers and mock data for tests that require user login or roles.
- `browserMocks.ts` — Mocks browser-specific APIs (like localStorage, window, etc.) for use in Node.js-based tests.

## Typical Usage

- These files are not tests themselves, but are imported or referenced by test files and the test runner (e.g., Vitest).
- They ensure that:
  - The database is migrated and ready before tests run.
  - Each test runs in isolation (e.g., using transactions).
  - Required environment variables and mocks are set up.
  - Authentication and authorization can be simulated in tests.

## How these are used

- The test runner (Vitest) is configured to use these setup files via its configuration (`setupFiles`, `globalSetup`, etc.).
- Test files import utilities from this directory as needed for database, authentication, or browser mocking.

---

**Note:**  
Modifying these files can affect the entire test suite. Ensure changes are tested thoroughly to avoid breaking test isolation or environment consistency.
