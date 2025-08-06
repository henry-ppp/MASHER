# Test Database Setup Guide

This guide documents the complete process for setting up and recreating the test database with all relevant migrations for the MASHER project.

## Overview

The test database setup involves:

1. Environment configuration
2. Database container setup
3. Migration application
4. Test database creation and reset procedures

## Prerequisites

- Docker and Docker Compose installed
- Node.js and pnpm installed
- Access to the project repository

## Step 1: Environment Configuration

### Create `.env.test` file

Copy the example environment file and configure it:

```bash
cp .env.test.example .env.test
```

### Configure `.env.test` variables

```env
# ==== Postgres credentials (test)
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DB_HOST=localhost
DB_PORT=5543        # must match your .env DB_PORT
POSTGRES_DB=mydb_test

# ==== Connection URL
DATABASE_URL=postgresql://postgres:postgres@localhost:${DB_PORT}/${POSTGRES_DB}
```

**Important:** Ensure `DB_PORT` matches the port in your main `.env` file.

## Step 2: Database Container Setup

### Start the database container

```bash
docker compose up db -d
```

This starts the PostgreSQL container using the configuration in `docker-compose.yml`.

### Verify container is running

```bash
docker compose ps
```

## Step 3: Create Test Database

### One-time test database creation

```bash
docker compose exec db createdb -U postgres mydb_test
```

**Note:** Replace 'postgres' with your `.env` matching username if modified.

## Step 4: Apply Migrations

### Run migrations on test database

```bash
# Ensure you're in the src directory
cd src

# Run migrations using Drizzle Kit
npx drizzle-kit migrate
```

**⚠️ Important:** Only use `npx drizzle-kit migrate`. Do not use `npx drizzle-kit push` or `npx drizzle-kit generate`.

### Verify migrations

Check that all migrations have been applied:

```bash
# List applied migrations
ls src/db/migrations/
```

Current migrations include:

- `0000_petite_leo.sql` - Initial schema setup
- `0001_total_hours_trigger.sql` - Total hours trigger
- `0002_plain_cammi.sql` - Additional schema updates
- `0003_deep_thunderbolts.sql` - Latest schema changes

## Step 5: Test Database Reset Script

### Using the reset script

The project includes a script to quickly reset the test database:

```bash
# Make script executable (if needed)
chmod +x src/scripts/reset-test-db.sh

# Run the reset script
./src/scripts/reset-test-db.sh
```

### Manual reset process

If you prefer to reset manually:

```bash
# Load environment variables
source .env.test

# Set password for psql
export PGPASSWORD="$POSTGRES_PASSWORD"

# Drop and recreate database
psql -h "$DB_HOST" -U "$POSTGRES_USER" -p "$DB_PORT" -c "DROP DATABASE IF EXISTS \"$POSTGRES_DB\";"
psql -h "$DB_HOST" -U "$POSTGRES_USER" -p "$DB_PORT" -c "CREATE DATABASE \"$POSTGRES_DB\";"

# Reapply migrations
cd src
npx drizzle-kit migrate
```

## Step 6: Running Tests

### Execute test suite

```bash
# Run tests in watch mode
pnpm test:watch

# Run tests once
pnpm test
```

### Test setup process

The test setup automatically:

1. Reads `.env.test` configuration
2. Connects to the test database
3. Applies all migrations via `globalSetup.ts`
4. Wraps each test in transaction (`BEGIN`/`ROLLBACK`) via `dbTestEnv.ts`

## Step 7: Troubleshooting

### Common Issues and Solutions

| Error                                 | Cause                                   | Solution                                 |
| ------------------------------------- | --------------------------------------- | ---------------------------------------- |
| `connect ECONNREFUSED 127.0.0.1:5432` | Container using localhost inside itself | Use `db:5432` in Docker URLs             |
| `Invalid URL` (Vitest)                | `${…}` placeholders not expanded        | Hard‑code URL or use `dotenv-expand`     |
| `relation "users" does not exist`     | Migrations never ran on that DB         | `npx drizzle-kit migrate`                |
| "Table already exists"                | Database state mismatch                 | `docker compose down db -v` then migrate |
| "Migration files not found"           | Files out of sync with dev branch       | `git checkout dev -- src/db/migration/`  |

### Quick reset for most issues

```bash
# Clean and restart
docker compose down db -v
git checkout dev -- src/db/migration/
docker compose up db -d
npx drizzle-kit migrate
```

## Step 8: Schema Changes (Approval Required)

**❌ `npx drizzle-kit generate` to only use upon approval**

If you need to make database schema changes:

1. **Consult with backend lead** before making any schema changes
2. **Follow team procedure** for consistency (ask backend lead for procedure)
3. **Never generate migrations without approval**

## Verification

### Check database connection

```bash
# Connect to test database
psql -h localhost -U postgres -p 5543 -d mydb_test

# List tables
\dt

# Exit
\q
```

### Verify migrations applied

```bash
# Check migration status
psql -h localhost -U postgres -p 5543 -d mydb_test -c "SELECT * FROM drizzle.__drizzle_migrations;"
```

## Summary

The test database setup process ensures:

- ✅ Isolated test environment
- ✅ All migrations applied correctly
- ✅ Consistent schema across test runs
- ✅ Transaction-based test isolation
- ✅ Quick reset capabilities

Once completed, you have a fully functional test database with all relevant migrations applied and ready for running the test suite.
