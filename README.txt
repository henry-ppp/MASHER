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
   git clone [repository-url]
   cd team-12-capstone-masher

2. Environment Setup
   a. Create development environment file:
      cp .env.example .env

   b. Create test environment file:
      cp .env.test.example .env.test

   c. Configure environment variables (.env example):
      # Application Ports
      HOST_PORT=30001        # Port for direct access to Next.js app

      # Database Configuration
      DB_PORT=55432         # PostgreSQL port
      POSTGRES_USER=postgres
      POSTGRES_PASSWORD=postgres
      POSTGRES_DB=mydb

      # Database URLs
      DATABASE_URL_DOCKER=postgresql://postgres:postgres@db:5432/mydb
      DATABASE_URL_LOCAL=postgresql://postgres:postgres@localhost:55432/mydb

3. Start the Application
   # Build and start all containers
   docker compose up --build

   # Or run in detached mode
   docker compose up -d --build

4. Database Setup
   # Apply database migrations
   cd src
   npx drizzle-kit migrate

   # Create test database
   docker compose exec db createdb -U postgres mydb_test

   # Seed the database (optional)
   npm run seed

TESTING
-------
Running Tests:
- Run all tests: npm test
- Run specific test file: npm test:watch
- Run backend API tests: npm test tests/backend/api
- Run frontend component tests: npm test tests/ui/components

Test Database Setup:
1. Verify test environment variables in .env.test
2. Create test database if not exists
3. Run migrations on test database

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
   npx drizzle-kit migrate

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
