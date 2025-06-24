# TA Scheduler Workflow Documentation

## Overview

The TA Scheduler dashboard provides a comprehensive view of TA assignments across courses for a given term. It displays summary statistics and detailed course information with filtering capabilities.

## Database Structure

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

## Data Flow

1. **Seed Script** (`seed-term-summary.ts`)

   - Creates test term (2024W1)
   - Seeds 6 courses with offerings
   - Creates 4 TAs and 3 instructors
   - Assigns instructors to courses
   - Creates TA requests for each course
   - Creates applications from all TAs
   - Allocates 1 TA per course (accepted status)

2. **API Processing**

   - Queries current term (2024W1)
   - Aggregates summary statistics
   - Builds course data with instructor info
   - Calculates metrics per course

3. **Frontend Display**
   - Shows summary cards
   - Displays filterable course table
   - Handles user interactions

## Testing

### Manual Testing

```bash
# 1. Seed the database
cd src
npx tsx scripts/seed-database/seed-term-summary.ts

# 2. Start the development server
npm run dev

# 3. Navigate to /ta-scheduler
# 4. Verify data displays correctly
```

### Automated Testing

```bash
# Run the test script
cd src
npx tsx scripts/test-ta-scheduler.ts

# Run unit tests
npm run test:backend
```

### Expected Results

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

1. **No data displayed**

   - Check if seed script ran successfully
   - Verify database connection
   - Check API endpoint response

2. **Missing instructor names**

   - Ensure seed script creates instructor records
   - Check instructor-course offering relationships

3. **Incorrect statistics**
   - Verify allocation status is 'accepted'
   - Check term code matches (2024W1)
   - Review aggregation logic in API

### Debug Steps

1. Check database tables for seeded data
2. Test API endpoint directly
3. Verify frontend data fetching
4. Check browser console for errors

## Future Enhancements

- Real-time updates
- Advanced filtering options
- Export functionality
- Conflict detection
- Workload optimization
- Email notifications
