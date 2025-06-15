C# Database Setup & Testing Guide

This guide walks new contributors through **getting Postgres + Drizzle running locally** and **executing the Vitest integration‑test suite** in under five minutes.

---

## 1  Prerequisites

| Tool               | Version  | Notes                                      |
| ------------------ | -------- | ------------------------------------------ |
| **pnpm**           | 9.x      | `npm i -g pnpm`                            |

---

## 2  Environment variables

Create **`.env`** at the repo root (already git‑ignored):

```env
# ───────── ports
HOST_PORT=3005           # Next.js on host
DB_PORT=5543             # Postgres on host

# ───────── credentials
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mydb

# ───────── URLs
DATABASE_URL=postgres://postgres:postgres@db:5432/mydb               # ↰ inside containers
DATABASE_URL_TEST=postgres://postgres:postgres@localhost:5543/mydb_test # ↰ host‑side Vitest
```

*If you change a port or DB name, update both URL variables.*

---

## 3  Boot the stack

```bash
# start Postgres + Next.js + dev nginx
docker compose up --build -d

```

### Common Docker commands

| Action                 | Command                                                         |
| ---------------------- | --------------------------------------------------------------- |
| Stop & keep data       | `docker compose down`                                           |
| Stop **and** wipe data | `docker compose down -v`                                        |
| DB psql shell          | `docker compose exec db psql -U $POSTGRES_USER -d $POSTGRES_DB` |

---

## 4  Apply migrations (dev or CI)

```bash
cd src/db
npx drizzle-kit generate 
npx drizzle-kit push    # uses drizzle.config.ts
```

This creates / updates all tables & enums from `src/db/schema`.

---

## 5  Create the *test* database (one‑time)

```bash
docker compose exec db createdb -U $POSTGRES_USER mydb_test
```

---

## 6  Run the Vitest suite

```bash
pnpm test          # optional | single run (CI)
pnpm test:watch    # try | live mode during dev
```

`tests/setup/dbTestEnv.ts` does the heavy lifting:

* Connects to **`${DATABASE_URL_TEST}`** via `pg` + Drizzle.
* Applies pending migrations to *mydb\_test* (first run only).
* Wraps every test in `BEGIN … ROLLBACK` so nothing persists.

Green output ⇒ DB, schema, and constraints are aligned.

---

## 7  Troubleshooting

| Error                                         | Cause                                                        | Fix                                                                |
| --------------------------------------------- | ------------------------------------------------------------ | ------------------------------------------------------------------ |
| `connect ECONNREFUSED 127.0.0.1:5432`         | Container tried localhost inside itself                      | Use `db:5432` in `DATABASE_URL` inside containers                  |
| `Invalid URL` (Vitest)                        | `${…}` placeholders not expanded                             | Hard‑code URL or load env with `dotenv-expand`                     |
| `relation "users" does not exist`             | Migrations never ran on that DB                              | `npx drizzle-kit generate && npx drizzle-kit push` against that DB |
| Drizzle insert fails but test expects success | Column names in test don’t match camel‑case in `schema/*.ts` | Fix the keys in `.values({...})`                                   |

---

🎉  You now have Postgres, Drizzle migrations, and the Vitest suite fully operational. Happy coding!
