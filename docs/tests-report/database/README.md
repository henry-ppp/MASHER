# Database Tests Overview

This directory contains **unit and integration tests** for the database layer, located in `src/tests/backend/db`. These tests verify that database operations, schema validation, and data integrity work correctly using Drizzle ORM.

## What is tested here?

- **Database Schema:**  
  Tests that table structures, columns, and constraints are defined correctly.
- **Data Operations:**  
  Verifies CRUD operations (Create, Read, Update, Delete) work as expected.
- **Foreign Key Relationships:**  
  Tests that database relationships and cascading operations function properly.
- **Data Validation:**  
  Ensures that database constraints and validation rules are enforced.
- **Enum Types:**  
  Tests that custom enum types are created and used correctly.
- **Default Values:**  
  Verifies that default values are applied correctly when inserting data.

## Test Files

- `cascade.spec.ts` — Tests cascading delete operations and foreign key relationships.
- `courseDefualts.spec.ts` — Tests default values for course-related tables.
- `enum.spec.ts` — Tests custom enum types and their validation.
- `user.spec.ts` — Tests user table operations and constraints.
- `users.allfields.spec.ts` — Tests all user table fields and their data types.

## Typical Test Structure

Each database test usually:
- Sets up a test database connection.
- Creates test data or uses fixtures.
- Performs database operations (insert, select, update, delete).
- Verifies that operations succeed or fail as expected.
- Checks that data integrity is maintained.
- Tests edge cases and error conditions.

## How to run these tests

From the project root or `src` directory, run:
```sh
npx vitest run tests/backend/db
```
or, for interactive mode:
```sh
npx vitest
```

---

**Note:**  
These tests require a running PostgreSQL database and may need specific environment variables for database connection. They typically use a separate test database to avoid affecting development data.
