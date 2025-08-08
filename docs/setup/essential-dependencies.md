# Essential Dependencies - MASHER TA Allocation System

This document lists the critical dependencies and their versions required for the MASHER project. These versions have been tested and are known to work together.

## Core Framework & Runtime

- **Node.js**: Latest LTS version (prerequisite)
- **pnpm**: 9.x (package manager)
- **next**: ^14.2.29 (React framework)
- **react**: ^18.2.0 (UI library)
- **react-dom**: ^18.2.0 (React DOM renderer)
- **typescript**: ^5.4.5 (TypeScript compiler)

## Database & ORM

- **drizzle-orm**: ^0.44.2 (Database ORM)
- **drizzle-kit**: ^0.31.1 (Database toolkit)
- **pg**: ^8.16.0 (PostgreSQL client)
- **@types/pg**: ^8.11.0 (PostgreSQL types)

## Authentication & Security

- **next-auth**: ^5.0.0-beta.28 (Authentication)
- **jsonwebtoken**: ^9.0.2 (JWT handling)
- **bcrypt**: ^6.0.0 (Password hashing)
- **@types/jsonwebtoken**: ^9.0.10 (JWT types)
- **@types/bcrypt**: ^5.0.2 (bcrypt types)

## Redis & Session Management

- **@upstash/redis**: ^1.28.4 (Redis client)
- **ioredis**: ^5.6.1 (Redis client alternative)

## UI Components & Styling

- **tailwindcss**: ^3.4.1 (CSS framework)
- **@radix-ui/react-\***: Various versions (UI primitives)
- **@mui/material**: ^7.2.0 (Material-UI components)
- **@mui/icons-material**: ^7.2.0 (Material-UI icons)
- **lucide-react**: ^0.344.0 (Icon library)
- **framer-motion**: ^12.23.0 (Animation library)

## Testing Framework

- **vitest**: ^3.2.3 (Test runner)
- **@testing-library/react**: ^16.3.0 (React testing utilities)
- **@testing-library/jest-dom**: ^6.6.3 (Jest DOM matchers)
- **@testing-library/user-event**: ^14.6.1 (User event simulation)
- **jsdom**: ^26.1.0 (DOM environment for testing)

## Development Tools

- **eslint**: 8.50.0 (Linting)
- **eslint-config-next**: 14.2.3 (Next.js ESLint config)
- **prettier**: ^3.5.3 (Code formatting)
- **husky**: ^9.1.7 (Git hooks)
- **lint-staged**: ^15.5.2 (Staged files linting)

## Data Processing

- **papaparse**: ^5.5.3 (CSV parsing)
- **xlsx**: ^0.18.5 (Excel file processing)
- **@types/papaparse**: ^5.3.16 (CSV parsing types)

## Calendar & Date Handling

- **react-big-calendar**: ^1.19.3 (Calendar component)
- **date-fns**: ^4.1.0 (Date utilities)
- **react-datepicker**: ^8.4.0 (Date picker component)
- **@types/react-big-calendar**: ^1.16.2 (Calendar types)

## State Management & Utilities

- **zustand**: ^4.5.7 (State management)
- **uuid**: ^10.0.0 (UUID generation)
- **dotenv**: ^16.5.0 (Environment variables)
- **clsx**: ^2.1.1 (Class name utilities)

## Critical Version Notes

⚠️ **Important**: These specific versions have been tested together and are known to work. Upgrading major versions may introduce breaking changes.

### Known Compatibility Requirements

1. **Next.js 14.2.29** - Required for App Router features
2. **React 18.2.0** - Required for concurrent features
3. **Drizzle ORM 0.44.2** - Matches current database schema
4. **Next-Auth 5.0.0-beta.28** - Required for authentication flow
5. **Vitest 3.2.3** - Required for current test configurations

### Package Manager

- **Must use pnpm 9.x** - Project is configured for pnpm, not npm or yarn
- Lock file: `pnpm-lock.yaml` (do not delete or modify manually)

## Installation Commands

```bash
# Install all dependencies
pnpm install

# Install specific dependency
pnpm add package-name@version

# Install dev dependency
pnpm add -D package-name@version
```

## Maintenance Notes

1. **Before upgrading any dependency**:

   - Check for breaking changes in release notes
   - Test thoroughly in development environment
   - Update this document with new versions

2. **Security updates**:

   - Regularly check for security vulnerabilities: `pnpm audit`
   - Update patch versions as needed

3. **Major version updates**:
   - Require team approval
   - Must update documentation
   - Comprehensive testing required

---

_Last updated: [Current Date]_
_Project Version: 1.0.0_
