# 📚 Database Setup Guide

This guide will help you set up and configure your PostgreSQL database with Drizzle ORM for local development. Follow the steps carefully for a smooth setup experience.

---

## 🚩 Step 1: Clone & Navigate to Repository

Clone the repository and checkout the desired branch:

```bash
git clone <repository-url>
cd <repository-directory>
git checkout <branch-name>
```

---

## 🛠️ Step 2: Initialize and Install Project Dependencies

If you do not have a `package.json` file, initialize the project first:

```bash
npm init -y
```

Then install the required dependencies:

```bash
npm install
```

Install specific dependencies:

```bash
npm install dotenv
npm install drizzle-orm drizzle-kit pg
```

or, if using yarn:

```bash
yarn add dotenv drizzle-orm drizzle-kit pg
```

---

## 🔑 Step 3: Configure Environment Variables

Copy the example `.env` file provided and edit it as needed:

```bash
cp .env.example .env
```

Example `.env` content:

```env
FRONTEND_PORT=3005
BACKEND_PORT=3006
DB_PORT=5432

POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mydb

DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mydb
```

Ensure the port (`DB_PORT`) matches your database configuration.

---

## 🐳 Step 4: Start PostgreSQL (Docker or Local)

### Option A: Docker

Run PostgreSQL using Docker:

```bash
docker run --name postgres-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=postgres -e POSTGRES_DB=mydb -p 5500:5432 -d postgres
```

**Using Docker Compose (`docker-compose.yml`):**

```yaml
version: '3'
services:
  db:
    image: postgres
    environment:
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
      POSTGRES_DB: mydb
    ports:
      - "5500:5432"
```

Start Docker Compose:

```bash
docker compose up -d
```

### Option B: Local PostgreSQL (via Homebrew)

Start PostgreSQL locally (default port `5432`):

```bash
brew services start postgresql
```

Adjust your `.env` file accordingly:

```env
DB_PORT=5432
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/mydb
```

---

## ⚙️ Step 5: Generate & Apply Migrations with Drizzle

Run migrations using Drizzle to synchronize your database schema:

```bash
npx drizzle-kit migrate
```

* This applies your schema defined in Drizzle ORM and migration files.

---

## 🚀 Step 6: Run Your Application

Finally, start your project:

```bash
npm run dev
```

or

```bash
yarn dev
```

This command typically launches both backend and frontend development servers.

---

## 🔄 Schema Updates

When schema updates are pushed:

```bash
git pull
npx drizzle-kit migrate
```

This ensures your database schema stays up-to-date.

---

## 🗒️ Troubleshooting

### Connection Issues

* Confirm PostgreSQL is running:

```bash
docker ps
# or
brew services list
```

* Verify database connection:

```bash
psql postgres://postgres:postgres@localhost:5500/mydb
```

### Port Conflicts

* If port conflicts occur, increment ports in `.env`.

---

## 🎯 Final Notes

* Keep `.env.example` updated.
* Always review migrations before applying to production.
* Maintain migration files in version control.

Enjoy your development!
