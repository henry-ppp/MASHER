MASHER - TA ALLOCATION SYSTEM
============================

OVERVIEW
--------
MASHER is a comprehensive Teaching Assistant (TA) allocation system designed to streamline the process of managing and assigning teaching assistants in an academic environment. The system handles TA applications, scheduling, assignments, and administrative tasks through a modern web interface.

TECH STACK
----------
Frontend: Next.js (React + Tailwind CSS)
Backend: Next.js API Routes
Database: PostgreSQL
ORM: Drizzle
Reverse Proxy: Nginx
DevOps: Docker, Docker Compose
Testing: Vitest, React Testing Library

PREREQUISITES
------------
- Node.js (Latest LTS version)
- pnpm 9.x (npm i -g pnpm)
- Docker and Docker Compose
- Git

GETTING STARTED
--------------
1. Clone the Repository
   git clone https://github.com/UBCO-COSC499-S2025/team-12-capstone-masher.git
   cd team-12-capstone-masher

2. Environment Setup

   a. Create development environment file (.env):
      Copy .env.example to .env
      Ensure this file is in .gitignore

      Configure environment variables:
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

   b. Create test environment file (.env.test):
      Copy .env.test.example to .env.test
      Ensure this file is in .gitignore

      Configure test environment variables:
      POSTGRES_USER=postgres
      POSTGRES_PASSWORD=postgres
      DB_HOST=localhost
      # DB_PORT must match your .env file
      POSTGRES_DB=mydb_test
      # DATABASE_URL must match your env file format
      # example: DATABASE_URL="postgresql://postgres:postgres@localhost:5543/mydb_test"
      
      REDIS_URL=redis://localhost:6379

3. Start the Application
   # Build and start all containers
   docker compose up --build

   # Or run in detached mode
   docker compose up -d --build

4. Database Setup
   # 1. Change directory
   cd src/db

   # 2. Start database
   docker compose up db -d

   # 3. Make sure you have the exact same migration files under src/db/migrations/ as dev branch 

   # 4. Run migrations
   npx drizzle-kit migrate

   # 5. Seed the database on /seed page
   # Visit localhost/seed in your browser
   # Ensure that your docker containers are running with docker compose up
   # The page will contain a UI interface for you to add seeded data to the database
   # This is to be used for dev purposes only

   # 6. Add test database for testing
   docker compose exec db createdb -U postgres mydb_test

UPDATING SCHEMA
--------------
To update the schema, write your changes to the desired table in src/db/schema. Then:

npx drizzle-kit generate
npx drizzle-kit migrate

More database notes and troubleshooting notes can be found in docs/setup/database-setup-and-policy.md

TESTING
-------
The project includes comprehensive test suites for different components.

Running Tests:
cd src  # Always ensure that you are in the src directory

# Run all tests
npm test

# Run specific test file
npm test:watch

# Run backend API tests
npm test tests/backend/api

# Run frontend component tests
npm test tests/ui/components

PROJECT STRUCTURE
---------------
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

DEVELOPMENT WORKFLOW
------------------
1. Branch Management
   - Create feature branches from 'dev'
   - Submit PRs to 'dev' branch
   - Main branch is protected

2. Database Changes
   - Consult backend lead before schema changes
   - Use 'npx drizzle-kit migrate' for migrations
   - Never use 'push' or 'generate' without approval

3. Testing
   - Write tests for new features
   - Ensure all tests pass before PR
   - Follow testing patterns in existing code

TROUBLESHOOTING
--------------
Common Issues:

1. Database Connection Issues
   # Reset database
   docker compose down db -v
   docker compose up db -d
   cd src/db
   npx drizzle-kit migrate
   # Visit localhost/seed and seed the schema
   # Ensure that your docker containers are running with docker compose up

2. Migration Problems
   # Sync migration files
   git checkout dev -- src/db/migrations/
   npx drizzle-kit migrate

3. Container Issues
   # Full reset
   docker compose down
   docker compose up --build

DOCUMENTATION
------------
Additional documentation can be found in the docs/ directory:
- docs/setup/ - Detailed setup guides
- docs/features/ - Feature documentation
- docs/troubleshooting logs/ - Common issues and solutions

CONTRIBUTING
-----------
1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

LICENSE
-------
This project is licensed under the terms specified in the LICENSE file.