# Database Setup & Testing Guide

This guide walks new contributors through **getting Postgres + Drizzle running locally** and **executing the Vitest integration‑test suite** in under five minutes.

---

## 1  Prerequisites

| Tool     | Version | Notes           |
| -------- | ------- | --------------- |
| **pnpm** | 9.x     | `npm i -g pnpm` |

---

## 2  Configuration files

There are two environment‑variable files:

* **`.env`** (for development & Docker)
* **`.env.test`** (for local test database)

A sample `.env.test` lives at the repo root as **`.env.test.example`**. To get started:

```bash
cp .env.test.example .env.test
```

Then open `.env.test` and fill in any placeholders (see below).

---

## 3  Environment variables

### 3.1  `.env` (development)

Place this at the **repo root** (git‑ignored).
Example:

```env
# ==== App & DB ports
HOST_PORT=3005
DB_PORT=5543

# ==== Postgres credentials (dev)
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mydb

# ==== Connection URLs
DATABASE_URL=postgresql://postgres:postgres@localhost:${DB_PORT}/${POSTGRES_DB}
DATABASE_URL_TEST=postgresql://postgres:postgres@localhost:${DB_PORT}/${POSTGRES_DB}
```

### 3.2  `.env.test` (tests)

Copy from `.env.test.example`, then update:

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

---

## 4  Apply migrations (dev or CI)

```bash
# Start database
docker compose up db -d

# Run migrations
npx drizzle-kit migrate

# Seed database (if needed)
npm run seed
```

**⚠️ Important:** Only use `npx drizzle-kit migrate`. Do not use `npx drizzle-kit push` or `npx drizzle-kit generate`.

---

## 5  Schema Changes (Approval Required)

**❌ `npx drizzle-kit generate` to only use upon approval**

If you need to make database schema changes:

1. **Consult with backend lead** before making any schema changes
2. **Follow team procedure** for consistency (ask backend lead for procedure)
3. **Never generate migrations without approval**

---

## 6  Create the *test* database (one‑time)

```bash
docker compose exec db createdb -U postgres mydb_test
```
- you can change 'postgres' with your ```.env``` matching username if it is modified.

---

## 7  Run the Vitest suite

```bash
pnpm test:watch    # try | live mode during dev
```

Behind the scenes `tests/setup/dbTestEnv.ts`:

* Reads **`.env.test`**
* Connects to `${DATABASE_URL}` on `mydb_test`
* Drops & recreates the database (first run)
* Applies all migrations
* Wraps each test in `BEGIN … ROLLBACK`

Green output ⇒ DB, schema, and constraints are aligned.

---

## 8  Troubleshooting

| Error                                         | Cause                                   | Fix                                                 |
| --------------------------------------------- | --------------------------------------- | --------------------------------------------------- |
| `connect ECONNREFUSED 127.0.0.1:5432`         | Container using localhost inside itself | Use `db:5432` in Docker URLs                        |
| `Invalid URL` (Vitest)                        | `${…}` placeholders not expanded        | Hard‑code URL or use `dotenv-expand`                |
| `relation "users" does not exist`             | Migrations never ran on that DB         | `npx drizzle-kit migrate`                           |
| Drizzle insert fails but test expects success | Schema or column mismatch               | Update keys in `.values({...})` or fix schema `/db` |
| "Table already exists"                        | Database state mismatch                 | `docker compose down db -v` then migrate            |
| "Migration files not found"                   | Files out of sync with dev branch       | `git checkout dev -- src/db/migration/`             |

**Quick fix for most issues:**
```bash
# Clean and restart
docker compose down db -v
git checkout dev -- src/db/migration/
docker compose up db -d
npx drizzle-kit migrate
npm run seed
```

---

🎉  You now have Postgres, Drizzle migrations, and Vitest fully operational. Happy coding!
