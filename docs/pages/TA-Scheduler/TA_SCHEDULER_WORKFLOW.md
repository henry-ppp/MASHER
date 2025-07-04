# TA Scheduler Workflow Documentation

## Overview

The TA Scheduler dashboard provides a comprehensive view of TA assignments across courses for a given term. It displays summary statistics and detailed course information with filtering capabilities.

## Database Architecture

### Core Tables

- **terms**: Academic terms (e.g., 2024W1)
- **courses**: Course definitions (e.g., COSC 101)
- **courseOfferings**: Course instances for a term
- **instructors**: Instructor assignments to course offerings
- **users**: TA and instructor user accounts
- **taRequests**: TA requests for course offerings
- **taApplications**: TA applications to requests
- **taAllocations**: Final TA assignments

### Relationships

```
terms (1) → (many) courseOfferings
courses (1) → (many) courseOfferings
courseOfferings (1) → (many) instructors
courseOfferings (1) → (many) taRequests
taRequests (1) → (many) taApplications
taApplications (1) → (1) taAllocations
users (1) → (many) taApplications (as applicant)
users (1) → (many) instructors (as instructor)
```

## API Endpoint

### `/api/ta-scheduler/data`

**Method**: GET

**Response**:

```typescript
{
  summary: {
    totalTAs: number;        // Unique TAs with accepted allocations
    avgAssign: string;       // Average assignments per TA
    unassigned: number;      // Courses with no accepted allocations
    heavy: number;          // TAs with > 1 assignment
  },
  courseData: Array<{
    course: string;          // Course code (e.g., "COSC101")
    instructor: string;      // Instructor name
    tas: string;            // Number of assigned TAs
    heavyLoad: string;      // "Yes" or "No"
    weeklyHours: number;    // Total assigned hours
    assignmentsPerTA: number; // Average hours per TA
    courseStatus: string;   // "Assigned", "Partially Assigned", etc.
    offeringId: string;     // Database ID
  }>
}
```

## Frontend Components

### Main Page (`/ta-scheduler`)

- Fetches data from API
- Displays summary statistics
- Renders filters and table

### Components

- **StatCard**: Displays individual summary metrics
- **SchedulerFilters**: Filter by course, instructor, status, etc.
- **SchedulerTable**: Displays course data in tabular format
- **Header**: Page header with title

## Setup & Testing

### Prerequisites

1. **Docker containers running**: `docker-compose up -d`
2. **Environment variables**: `.env` file in root directory
3. **Database migrations**: Applied to the database

### Quick Start

```bash
# 1. Ensure Docker containers are running
docker-compose up -d

# 2. Apply database migrations (if not already done)
cd src/db
npx drizzle-kit push

# 3. Seed the database with test data
cd ../..
npx tsx src/scripts/seed-database/seed-term-summary.ts

# 4. Start the development server
cd src
npm run dev

# 5. Navigate to the dashboard
# http://localhost:3000/ta-scheduler
```

### Automated Testing

```bash
# Run the complete test workflow
cd src
npx tsx scripts/test-ta-scheduler.ts

# Run unit tests
npm run test:backend
```

## Data Flow

### 1. Seed Script (`seed-term-summary.ts`)

- Creates test term (2024W1)
- Seeds 6 courses with offerings
- Creates 4 TAs and 3 instructors
- Assigns instructors to courses
- Creates TA requests for each course
- Creates applications from all TAs
- Allocates 1 TA per course (accepted status)

### 2. API Processing

- Queries current term (2024W1)
- Aggregates summary statistics
- Builds course data with instructor info
- Calculates metrics per course

### 3. Frontend Display

- Shows summary cards
- Displays filterable course table
- Handles user interactions

## Expected Results

After seeding:

- **Summary**: 4 TAs, 1.5 avg assignments, 0 unassigned, 1 heavy workload
- **Courses**: 6 courses with instructor names
- **Status**: Mix of "Assigned" and "Partially Assigned"

## Key Features

### Summary Statistics

- **Total TAs**: Count of unique TAs with accepted allocations
- **Avg Assign**: Average number of assignments per TA
- **Unassigned**: Courses without any accepted TA allocations
- **Heavy Workloads**: TAs assigned to multiple courses

### Course Status Logic

- **Assigned**: All requested TAs allocated
- **Partially Assigned**: Some TAs allocated but not all
- **Pending**: Request submitted but no allocations
- **Unassigned**: No TA allocations
- **Conflicts**: Declined allocations present

### Filtering

- By course code
- By instructor name
- By heavy load status
- By course status (assigned, unassigned, etc.)

## Troubleshooting

### Common Issues

1. **Database Connection Errors**

   - Ensure Docker containers are running
   - Check environment variables in `.env`
   - Verify database migrations are applied

2. **No Data Displayed**

   - Run the seed script: `npx tsx src/scripts/seed-database/seed-term-summary.ts`
   - Check API endpoint response
   - Verify term code matches (2024W1)

3. **Missing Instructor Names**

   - Ensure seed script creates instructor records
   - Check instructor-course offering relationships

4. **Incorrect Statistics**
   - Verify allocation status is 'accepted'
   - Check term code matches (2024W1)
   - Review aggregation logic in API

### Debug Steps

1. Check database tables for seeded data
2. Test API endpoint directly
3. Verify frontend data fetching
4. Check browser console for errors

## Development Guidelines

### Database Operations

- Use `import { db, schema } from '@/db'` for consistency
- Follow established patterns from main branch
- Use proper error handling and logging

### Testing

- Follow the established test patterns
- Use transaction rollbacks for test isolation
- Validate data structure and business logic

### Code Quality

- Use TypeScript for type safety
- Follow established naming conventions
- Add proper error handling and logging

## Future Enhancements

- Real-time updates
- Advanced filtering options
- Export functionality
- Conflict detection
- Workload optimization
- Email notifications
