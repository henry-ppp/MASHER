# Test Organization

This project uses a modular test structure that separates UI and backend tests for better organization and faster execution.

## Test Structure

```
src/tests/
├── ui/                    # Frontend/UI tests
│   ├── components/        # Component tests (React components)
│   ├── pages/            # Page integration tests
│   └── auth/             # Auth UI tests (forms, pages)
├── backend/              # Backend tests
│   ├── api/              # API endpoint tests
│   ├── db/               # Database tests
│   └── services/         # Business logic tests
└── setup/                # Test setup files
```

## Test Types

### UI Tests (`tests/ui/`)

- **Environment**: jsdom (browser-like environment)
- **Purpose**: Test React components, pages, and user interactions
- **Examples**: Component rendering, form submissions, page layouts

### Backend Tests (`tests/backend/`)

- **Environment**: node (server environment)
- **Purpose**: Test API endpoints, database operations, and business logic
- **Examples**: API routes, database queries, authentication logic

## Running Tests

### All Tests

```bash
# Run all tests
npm test

# Watch mode for all tests
npm run test:watch
```

### UI Tests Only

```bash
# Run UI tests
npm run test:ui

# Watch mode for UI tests
npm run test:ui:watch
```

### Backend Tests Only

```bash
# Run backend tests
npm run test:backend

# Watch mode for backend tests
npm run test:backend:watch
```

### Combined

```bash
# Run both UI and backend tests sequentially
npm run test:all
```

## Test Configuration

- **Main Config**: `vitest.config.ts` - Runs all tests
- **UI Config**: `vitest.ui.config.ts` - UI tests only with jsdom
- **Backend Config**: `vitest.backend.config.ts` - Backend tests only with node

## Writing Tests

### UI Tests

- Use `@testing-library/react` for component testing
- Test user interactions, rendering, and accessibility
- Mock external dependencies and API calls

### Backend Tests

- Test API endpoints, database operations, and business logic
- Use real database connections or mocks as appropriate
- Focus on data validation, error handling, and business rules

## Best Practices

1. **Component Tests**: Test individual components in isolation
2. **Page Tests**: Test component integration and page layout
3. **API Tests**: Test endpoint functionality and data handling
4. **Database Tests**: Test data persistence and relationships
5. **Mock External Dependencies**: Don't test third-party services

## Coverage

Test coverage is automatically generated for both UI and backend tests. Coverage reports are available in the `coverage/` directory after running tests.
