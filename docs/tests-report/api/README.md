# API Tests Overview

This document describes the **integration tests** for the backend API endpoints, located in `src/tests/backend/api`. These tests verify that the REST API endpoints function correctly, handle requests and responses properly, and maintain data integrity.

## What is tested here?

- **API Endpoints:**  
  Verifies that each API route responds with the correct status codes and data formats.
- **Request/Response Handling:**  
  Ensures that the API properly processes incoming requests and returns appropriate responses.
- **Data Validation:**  
  Tests that the API validates input data and handles invalid requests gracefully.
- **Database Integration:**  
  Verifies that API calls correctly interact with the database (create, read, update, delete operations).
- **Error Handling:**  
  Ensures that the API returns proper error messages and status codes when things go wrong.

## Test Files

- `courses.test.ts` — Tests the courses API endpoints (CRUD operations for course management).
- `meetings.test.ts` — Tests the course meetings API endpoints (scheduling and management).
- `offerings.test.ts` — Tests the course offerings API endpoints (term-based course offerings).
- `ta-scheduler.test.ts` — Tests the TA scheduling API endpoints (assignment and scheduling logic).

## Typical Test Structure

Each API test usually:
- Sets up test data or mocks the database.
- Makes HTTP requests to the API endpoints.
- Verifies the response status codes and data.
- Checks that the database state is updated correctly.
- Tests error conditions and edge cases.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/backend/api
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests require a running database connection and may need specific environment variables to be set up correctly.
