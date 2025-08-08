# MASHER - TA Allocation System

## 🌟 Overview

MASHER is a comprehensive Teaching Assistant (TA) allocation system designed to streamline the process of managing and assigning teaching assistants in an academic environment. The system handles TA applications, scheduling, assignments, and administrative tasks through a modern web interface.

## 🛠 Tech Stack

- **Frontend**: Next.js (React + Tailwind CSS)
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL
- **ORM**: Drizzle
- **Reverse Proxy**: Nginx
- **DevOps**: Docker, Docker Compose
- **Testing**: Vitest, React Testing Library

## 📋 Prerequisites

- Node.js (Latest LTS version)
- pnpm 9.x (`npm i -g pnpm`)
- Docker and Docker Compose
- Git

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone https://github.com/UBCO-COSC499-S2025/team-12-capstone-masher.git
cd team-12-capstone-masher
```

### 2. Environment Setup

### 1. Create a `.env` File

Make a copy of the `.env.example` file in the root directory and rename it to `.env`.

**Ensure that you add this file to **gitignore** if it isn't already there.**

This file contains port numbers and credentials for the database and application. Each service runs on a unique port:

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

If any port is already in use, Docker will fail to start. Change the port number in your .env file.

2. Create test environment file:

Make a copy of the `.env.test.example` file in the root directory and rename it to `.env.test`.

**Ensure that you add this file to **gitignore** if it isn't already there.**

This file contains port numbers and credentials for the test database essential for running tests. Each service runs on a unique port:

```bash
# make new file with name .env.test

POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DB_HOST=localhost
## DB_PORT= match your env file
POSTGRES_DB=mydb_test
## DATABASE_URL= "match your env file"
## example: DATABASE_URL="postgresql://postgres:postgres@localhost:5543/mydb_test"

REDIS_URL=redis://localhost:6379
```

### 3. Start the Application

```bash
# Build and start all containers
docker compose up --build

# Or run in detached mode
docker compose up -d --build
```

### 4. Database Setup

```bash
# 1. Change directory
cd src/db

# 2. Start database
docker compose up db -d

# 3. Make sure you have the exact same migration files under src/db/migrations/ as dev branch

# 4. Run migrations
npx drizzle-kit migrate

# 5. Seed the database on /seed page
# Visit localhost/seed on your browser.
# Ensure that your docker containers are running with docker compose up
# The page will contain a UI interface for you to add seeded data to the database
# This is to be used for dev purposes only

# 6. Add test db for testing
docker compose exec db createdb -U postgres mydb_test
```

# Updating schema

To update the schema. Write your changes to the desired table in src\db\schema. Then

```bash
npx drizzle-kit generate
npx drizzle-kit migrate
```

More database notes and troubleshooting notes can be found in docs\setup\database-setup-and-policy.md

## 🧪 Testing

The project includes comprehensive test suites for different components:

### Running Tests

```bash
cd src  #Always ensure that you are in the src directory.

# Run all tests
npm test

# Run specific test file
npm test:watch

# Run backend API tests
npm test tests/backend/api

# Run frontend component tests
npm test tests/ui/components
```

## 📚 Project Structure

```
.
├── docker-compose.yml    # Docker services configuration
├── src/
│   ├── app/             # Next.js application
│   │   ├── api/        # API routes
│   │   └── ...         # Page components
│   ├── components/      # React components
│   ├── db/             # Database configuration
│   │   ├── migrations/ # Database migrations
│   │   └── schema/     # Database schema
│   ├── lib/            # Utility functions
│   └── tests/          # Test files
└── docs/               # Documentation
```

## 🔧 Development Workflow

1. **Branch Management**

   - Create feature branches from `dev`
   - Submit PRs to `dev` branch
   - Main branch is protected

2. **Database Changes**

   - Consult backend lead before schema changes
   - Use `npx drizzle-kit migrate` for migrations
   - Never use `push` or `generate` without approval

3. **Testing**
   - Write tests for new features
   - Ensure all tests pass before PR
   - Follow testing patterns in existing code

## 🚨 Troubleshooting

### Common Issues

1. **Database Connection Issues**

```bash
# Reset database
docker compose down db -v
docker compose up db -d
cd src/db
npx drizzle-kit migrate
# Visit localhost/seed and seed the schema.
# Ensure that your docker containers are running with docker compose up.
```

2. **Migration Problems**

```bash
# Sync migration files
git checkout dev -- src/db/migrations/
npx drizzle-kit migrate
```

3. **Container Issues**

```bash
# Full reset
docker compose down
docker compose up --build
```

## 📝 Documentation

Additional documentation can be found in the `docs/` directory:

- `docs/setup/` - Detailed setup guides
- `docs/features/` - Feature documentation
- `docs/troubleshooting logs/` - Common issues and solutions

## 📦 Essential Dependencies

For detailed information about critical dependencies and their versions, see [Essential Dependencies Guide](docs/setup/essential-dependencies.md).

**Key dependency requirements:**

- **Node.js**: Latest LTS version
- **pnpm**: 9.x (required package manager)
- **Next.js**: ^14.2.29
- **React**: ^18.2.0
- **Drizzle ORM**: ^0.44.2
- **PostgreSQL**: Compatible with pg ^8.16.0

⚠️ **Important**: Use the exact versions specified in the dependencies guide to ensure compatibility.

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the terms specified in the LICENSE file.
