# 🐳 Dockerized Setup – TA Allocation System

This document is a comprehensive guide to set up your Docker environment to containerize the **Next.js application**, **PostgreSQL database**, and **Nginx reverse proxy**. The setup ensures consistent environments across all team members' machines.

---

## 📦 Tech Stack

- **Frontend**: Next.js (React + Tailwind CSS)
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **Reverse Proxy**: Nginx
- **DevOps**: Docker, Docker Compose

---

## ⚙️ Setup Instructions

### 1. Create Environment Files

#### Development Environment (.env)

Make a copy of the `.env.example` file in the root directory and rename it to `.env`.

**Ensure that you add this file to **gitignore** if it isn't already there.**

```env
# =======================
# Application Port Config
# =======================

# Port exposed to host for the app (Next.js)
HOST_PORT=30001

# Port exposed to host for PostgreSQL
DB_PORT=55432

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

# Used by Docker-internal services like backend and drizzle (DO NOT use localhost here)
DATABASE_URL_DOCKER=postgresql://postgres:postgres@db:5432/mydb

# Used by local development tools (e.g., pgAdmin, Drizzle CLI on host machine)
DATABASE_URL_LOCAL=postgresql://postgres:postgres@localhost:${DB_PORT}/mydb

DB_HOST=localhost
DB_USER=postgres
DB_PASSWORD=postgres
DB_NAME=mydb

REDIS_URL=redis://localhost:6379
```

#### Test Environment (.env.test)

Make a copy of the `.env.test.example` file and rename it to `.env.test`.

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DB_HOST=localhost
# DB_PORT must match your .env file
POSTGRES_DB=mydb_test
# DATABASE_URL must match your env file format
# example: DATABASE_URL="postgresql://postgres:postgres@localhost:5543/mydb_test"

REDIS_URL=redis://localhost:6379
```

### 2. Start the Application

```bash
# Build and start all containers
docker compose up --build

# Or run in detached mode
docker compose up -d --build
```

### 3. Verify Services

After starting the containers, verify that all services are running properly:

```bash
# Check container status
docker compose ps

# Check logs for any errors
docker compose logs
```

You should see the following containers running:

- Next.js application
- PostgreSQL database
- Nginx reverse proxy
- Redis (for session management)

---

## 🔧 Docker Troubleshooting Guide

### Common Container Issues

#### 1. Container Startup Problems

```bash
# Full system reset
docker compose down
docker volume prune -f  # Warning: removes all unused volumes
docker compose up --build

# Check container status
docker compose ps
docker compose logs
```

**Common Symptoms:**

- Containers not starting
- Services unreachable
- Port conflicts

**Solutions:**

- Check if ports are already in use
- Verify Docker daemon is running
- Review container logs for errors

#### 2. Port Conflicts

If you see errors about ports being in use:

1. Check which process is using the port:

```bash
# On Windows
netstat -ano | findstr "PORT_NUMBER"
```

2. Either:
   - Stop the conflicting process, or
   - Change the port in your .env file

#### 3. Volume Issues

If containers can't access volumes or data isn't persisting:

```bash
# List volumes
docker volume ls

# Clean up unused volumes
docker volume prune

# Recreate specific volume
docker volume rm volume_name
docker compose up -d
```

### Prevention Tips

1. **Always check container status:**

```bash
docker compose ps
docker compose logs
```

2. **Monitor resource usage:**

```bash
docker stats
```

3. **Keep your environment clean:**

```bash
# Remove unused containers and volumes
docker compose down
docker system prune -f
```

4. **Maintain consistent versions:**

- Keep Docker and Docker Compose updated
- Use specified Node.js version
- Follow the team's version requirements

## 💡 General Tips

- Use `docker compose logs -f` to stream logs in real-time
- Keep `.env` and `.env.test` in your `.gitignore`
- Regularly pull from dev branch to stay updated
- Nginx reverse proxy runs on port 80 and proxies to your HOST_PORT

---

## 📂 Project Structure

```
.
├── docker-compose.yml          # Docker services configuration
├── .env.example               # Environment variables template
├── .env.test.example          # Test environment template
├── src/                       # Main application directory
│   ├── app/                   # Next.js application
│   │   ├── api/              # API routes
│   │   │   ├── admin/        # Admin endpoints
│   │   │   ├── auth/         # Authentication endpoints
│   │   │   └── ...          # Other API endpoints
│   │   └── ...              # Page components
│   ├── components/           # React components
│   ├── db/                   # Database configuration
│   │   ├── migrations/       # Database migrations
│   │   ├── schema/          # Database schema
│   │   └── drizzle.config.ts # Drizzle configuration
│   ├── lib/                  # Utility functions
│   ├── tests/               # Test files
│   └── Dockerfile           # App container configuration
├── nginx/                    # Nginx configuration
│   ├── Dockerfile
│   ├── nginx.conf.template
│   └── entrypoint.sh
├── docs/                    # Documentation
│   ├── setup/              # Setup guides
│   ├── features/           # Feature documentation
│   └── troubleshooting logs/ # Troubleshooting guides
└── scripts/                # Utility scripts
```

### Key Docker-Related Files

1. **Root Level**

   - `docker-compose.yml` - Main Docker composition file
   - `.env.example` - Environment variables template
   - `.env.test.example` - Test environment template

2. **Application Container**

   - `src/Dockerfile` - Next.js application container configuration
   - `src/package.json` - Node.js dependencies and scripts

3. **Nginx Container**

   - `nginx/Dockerfile` - Nginx container configuration
   - `nginx/nginx.conf.template` - Nginx server configuration
   - `nginx/entrypoint.sh` - Container startup script

4. **Database**
   - Database configuration is handled through Docker Compose
   - Persistence through Docker volumes

For database-specific setup and troubleshooting, please refer to [Database Setup and Policy Guide](database-setup-and-policy.md).
