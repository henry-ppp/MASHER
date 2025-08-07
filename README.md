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

1. Create development environment file:

```bash
cp .env.example .env
```

2. Create test environment file:

```bash
cp .env.test.example .env.test
```

3. Configure the environment variables in both files according to your setup:

`.env` example:

```env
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
# Apply database migrations
cd src
npx drizzle-kit migrate

# Create test database
docker compose exec db createdb -U postgres mydb_test

# Seed the database (optional)
npm run seed
```

## 🧪 Testing

The project includes comprehensive test suites for different components:

### Running Tests

```bash
# Run all tests
npm test

# Run specific test file
npm test:watch

# Run backend API tests
npm test tests/backend/api

# Run frontend component tests
npm test tests/ui/components
```

### Test Database Setup

Ensure your test database is properly configured:

1. Verify test environment variables in `.env.test`
2. Create test database if not exists
3. Run migrations on test database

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
npx drizzle-kit migrate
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

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📄 License

This project is licensed under the terms specified in the LICENSE file.
