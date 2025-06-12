# 🐳 Dockerized Setup – TA Allocation System
This document is a comprehensive guide to set up your Docker environment to containerize the **Next.js application**, **PostgreSQL database**, and **Drizzle ORM setup**. The setup ensures consistent environments across all team members' machines.

---

## 📦 Tech Stack

- **App**: Next.js (React + API Routes + Tailwind CSS)
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **DevOps**: Docker, Docker Compose, GitHub Actions

---

## ⚙️ Setup Instructions

### 1. Create a `.env` File

Make a copy of the `.env.example` file in the root directory and rename it to `.env`.

**Ensure that you add this file to **gitignore** if it isn't already there.**

This file contains port numbers and credentials for the database and application. Each service runs on a unique port.

```env
HOST_PORT=3000
DB_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
POSTGRES_DB=mydb
DATABASE_URL_DOCKER=postgresql://postgres:postgres@db:5432/mydb
DATABASE_URL_LOCAL=postgresql://postgres:postgres@localhost:5432/mydb
DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=mydb
```

If port any is already in use, Docker will fail to start. Change the port number in you .env file



### 2. Start the Containers

Run the following in the project root:

```bash
docker compose up --build
```

You should see output from PostgreSQL, web, and nginx containers.

---

## 📊 Test the Setup

### ✅ Fullstack App

Go to:

```
http://localhost:3000
```
_Or if you changed the HOST_PORT use that instead_

You should see: `Hello from Dockerized Next.js!`

### ✅ Database

Run:

```bash
docker exec -it postgres_db psql -U postgres -d mydb
```

Then try:

```sql
\dt  -- list tables
\l   -- list databases
```

### ✅ Drizzle ORM

To push your schema changes to the database:

```bash
cd app/drizzle
npx drizzle-kit push --config=drizzle.config.ts
```

You should see:
```
[✓] Pulling schema from database...
[✓] Changes applied
```

```
[✓] Pulling schema from database...
[i] No changes detected
```

If you see this, Drizzle is set up correctly.

---

## 🚜 Tear Down

To stop and clean up containers:

```bash
docker compose down
```

Note: Data is persisted in Docker volume `pgdata` and won’t be lost.

---

## 💡 Tips

- Use `docker compose logs -f` to stream logs.
- Use `.env.example` for reference and keep `.env` local.
- If you're troubleshooting Drizzle errors, ensure your `.env` has all the required values and SSL settings are appropriate.
- Nginx reverse proxy runs on port 80 and proxies to port 3000.

---

## 📂 Updated File Structure

```
.
├── docker-compose.yml
├── .env.example
├── app/
│   ├── pages/          # Next.js pages and API routes
│   ├── public/         # Static assets
│   ├── styles/         # CSS and styling
│   ├── package.json
│   ├── package-lock.json
│   ├── Dockerfile      # App container configuration
│   ├── drizzle/        # Drizzle ORM config and schema
│   │   ├── schema.ts
│   │   ├── drizzle.config.ts
│   │   └── migrations/
│   └── docker/
│       └── nginx/
│           ├── Dockerfile
│           ├── nginx.conf.template
│           └── entrypoint.sh
```

