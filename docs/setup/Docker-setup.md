# 🐳 Dockerized Setup – TA Allocation System

This document is a comprehensive guide to set up your Docker environment to containerize the **Next.js application**, **PostgreSQL database**, and **Nginx reverse proxy**. The setup ensures consistent environments across all team members' machines.

---

## 📦 Tech Stack

- **App**: Next.js (React + API Routes + Tailwind CSS)
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **Reverse Proxy**: Nginx
- **DevOps**: Docker, Docker Compose, GitHub Actions

---

## ⚙️ Setup Instructions

### 1. Create a `.env` File

Make a copy of the `.env.example` file in the root directory and rename it to `.env`.

**Ensure that you add this file to **gitignore** if it isn't already there.**

This file contains port numbers and credentials for the database and application. Each service runs on a unique port:

```env
# =======================
# Application Port Config
# =======================

# Port exposed to host for the app (Next.js)
HOST_PORT=3005


# Port exposed to host for PostgreSQL
DB_PORT=5543


# =======================
# PostgreSQL Credentials
# =======================

# Database username
POSTGRES_USER=postgres

# Database password
POSTGRES_PASSWORD=postgres

# Database name
POSTGRES_DB=mydb


# ===========================
# PostgreSQL Connection URLs
# ===========================

DATABASE_URL=postgresql://postgres:postgres@localhost:${DB_PORT}/${POSTGRES_DB}
DATABASE_URL_TEST=postgresql://postgres:postgres@localhost:${DB_PORT}/${POSTGRES_DB}


DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=mydb
```

If any port is already in use, Docker will fail to start. Change the port number in your .env file.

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
http://localhost:30001
```

_Or if you changed the HOST_PORT use that instead_

You should see: `Hello from Dockerized Next.js!`

### ✅ Nginx Proxy

Visit `http://localhost` in your browser - you should see the same page as above. If you see a "Welcome to nginx!" page instead, check the container logs:

```bash
docker logs team-12-capstone-masher-nginx-1
```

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

Note: Data is persisted in Docker volume `pgdata` and won't be lost.

---

## 💡 Tips

- Use `docker compose logs -f` to stream logs.
- Use `.env.example` for reference and keep `.env` local.
- If you're troubleshooting Drizzle errors, ensure your `.env` has all the required values and SSL settings are appropriate.
- Nginx reverse proxy runs on port 80 and proxies to port 30001 (or your HOST_PORT).

---

## 📂 Project Structure

```
.
├── docker-compose.yml    # Docker services configuration
├── .env.example         # Environment variables template
├── docker/             # Docker configuration files
│   └── nginx/         # Nginx reverse proxy setup
│       ├── Dockerfile
│       ├── nginx.conf.template
│       └── entrypoint.sh
├── app/               # Next.js application
│   ├── app/          # Next.js App Router
│   │   ├── page.tsx
│   │   ├── layout.tsx
│   │   └── globals.css
│   ├── public/       # Static assets
│   ├── styles/       # Additional CSS
│   ├── package.json
│   ├── Dockerfile    # App container configuration
│   └── drizzle/      # Drizzle ORM config and schema
│       ├── schema.ts
│       ├── drizzle.config.ts
│       └── migrations/
```
