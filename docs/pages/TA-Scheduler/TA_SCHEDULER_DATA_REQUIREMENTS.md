# TA Scheduler Data Requirements

## Overview

This document outlines the data requirements for the TA Scheduler dashboard to function properly. The dashboard displays course offerings, meetings, and TA assignments with various status indicators.

## Required Database Tables

### 1. Terms

- **Purpose**: Academic terms (e.g., Fall 2024, Winter 2025)
- **Key Fields**:
  - `id` (primary key)
  - `name` (e.g., "Fall 2024")
  - `start_date`
  - `end_date`
  - `is_active` (boolean)

### 2. Courses

- **Purpose**: Course definitions
- **Key Fields**:
  - `id` (primary key)
  - `code` (e.g., "COSC 499")
  - `name` (e.g., "Capstone Project")
  - `description`

### 3. Course Offerings

- **Purpose**: Specific course instances in a term
- **Key Fields**:
  - `id` (primary key)
  - `course_id` (foreign key to courses)
  - `term_id` (foreign key to terms)
  - `instructor_id` (foreign key to users)
  - `section` (e.g., "001")
  - `capacity`
  - `enrolled`

### 4. Course Meetings

- **Purpose**: Individual class sessions
- **Key Fields**:
  - `id` (primary key)
  - `offering_id` (foreign key to course_offerings)
  - `day_of_week` (0-6, where 0 is Sunday)
  - `start_time` (time)
  - `end_time` (time)
  - `room` (e.g., "ASC 201")
  - `meeting_type` (e.g., "LECTURE", "LAB", "TUTORIAL")

### 5. Users

- **Purpose**: All system users (instructors, TAs, students)
- **Key Fields**:
  - `id` (primary key)
  - `email`
  - `first_name`
  - `last_name`
  - `role` (e.g., "INSTRUCTOR", "TA", "STUDENT")

### 6. TA Assignments

- **Purpose**: Links TAs to course offerings
- **Key Fields**:
  - `id` (primary key)
  - `ta_id` (foreign key to users)
  - `offering_id` (foreign key to course_offerings)
  - `status` (e.g., "ASSIGNED", "PENDING", "COMPLETED")

## Required Data Relationships

### Hierarchical Structure

```
Terms
├── Course Offerings (belongs to term)
│   ├── Course (belongs to offering)
│   ├── Instructor (belongs to offering)
│   ├── Course Meetings (belongs to offering)
│   └── TA Assignments (belongs to offering)
│       └── TA (belongs to assignment)
```

### Key Relationships

1. **Course Offerings** must have:

   - Valid `course_id` referencing an existing course
   - Valid `term_id` referencing an existing term
   - Valid `instructor_id` referencing a user with role "INSTRUCTOR"

2. **Course Meetings** must have:

   - Valid `offering_id` referencing an existing course offering

3. **TA Assignments** must have:
   - Valid `ta_id` referencing a user with role "TA"
   - Valid `offering_id` referencing an existing course offering

## Status Values

### TA Assignment Statuses

- `ASSIGNED`: TA is actively assigned to the course
- `PENDING`: TA assignment is pending approval
- `COMPLETED`: TA assignment has been completed
- `CANCELLED`: TA assignment was cancelled

### Meeting Types

- `LECTURE`: Regular lecture sessions
- `LAB`: Laboratory sessions
- `TUTORIAL`: Tutorial sessions
- `OFFICE_HOURS`: Office hours sessions

## Expected Dashboard Results

### Sample Data Structure

The API endpoint `/api/ta-scheduler/data` should return data in this format:

```json
{
  "offerings": [
    {
      "id": 1,
      "course": {
        "code": "COSC 499",
        "name": "Capstone Project"
      },
      "term": {
        "name": "Fall 2024"
      },
      "instructor": {
        "name": "Dr. John Smith"
      },
      "section": "001",
      "capacity": 30,
      "enrolled": 25,
      "meetings": [
        {
          "id": 1,
          "day_of_week": 1,
          "start_time": "10:00:00",
          "end_time": "11:30:00",
          "room": "ASC 201",
          "meeting_type": "LECTURE"
        }
      ],
      "ta_assignments": [
        {
          "id": 1,
          "ta": {
            "name": "Jane Doe"
          },
          "status": "ASSIGNED"
        }
      ]
    }
  ]
}
```

### Dashboard Display

The dashboard will show:

- Course code and name
- Term name
- Instructor name
- Section number
- Enrollment statistics (capacity/enrolled)
- Meeting schedule (day, time, room, type)
- TA assignments with status indicators

## Sample Seed Data Structure

### Minimum Viable Data

```sql
-- Terms
INSERT INTO terms (name, start_date, end_date, is_active) VALUES
('Fall 2024', '2024-09-01', '2024-12-31', true),
('Winter 2025', '2025-01-01', '2025-04-30', true);

-- Courses
INSERT INTO courses (code, name, description) VALUES
('COSC 499', 'Capstone Project', 'Final year capstone project'),
('COSC 301', 'Software Engineering', 'Software development principles');

-- Users (Instructors)
INSERT INTO users (email, first_name, last_name, role) VALUES
('john.smith@ubc.ca', 'John', 'Smith', 'INSTRUCTOR'),
('jane.doe@ubc.ca', 'Jane', 'Doe', 'INSTRUCTOR');

-- Users (TAs)
INSERT INTO users (email, first_name, last_name, role) VALUES
('ta1@ubc.ca', 'Alice', 'Johnson', 'TA'),
('ta2@ubc.ca', 'Bob', 'Wilson', 'TA');

-- Course Offerings
INSERT INTO course_offerings (course_id, term_id, instructor_id, section, capacity, enrolled) VALUES
(1, 1, 1, '001', 30, 25),
(2, 1, 2, '001', 40, 35);

-- Course Meetings
INSERT INTO course_meetings (offering_id, day_of_week, start_time, end_time, room, meeting_type) VALUES
(1, 1, '10:00:00', '11:30:00', 'ASC 201', 'LECTURE'),
(1, 3, '14:00:00', '16:00:00', 'ASC 301', 'LAB'),
(2, 2, '09:00:00', '10:30:00', 'ASC 202', 'LECTURE');

-- TA Assignments
INSERT INTO ta_assignments (ta_id, offering_id, status) VALUES
(3, 1, 'ASSIGNED'),
(4, 2, 'PENDING');
```

## Implementation Notes

### Database Schema

- Ensure all foreign key constraints are properly set up
- Use appropriate data types (e.g., `time` for start_time/end_time)
- Consider adding indexes on frequently queried fields

### API Requirements

- The `/api/ta-scheduler/data` endpoint should aggregate data from multiple tables
- Include proper error handling for missing relationships
- Return instructor names as concatenated first_name + last_name

### Testing Considerations

- Test with various enrollment scenarios (empty, full, partially enrolled)
- Test with different TA assignment statuses
- Test with courses that have multiple meetings per week
- Test with courses that have no TA assignments

## Common Issues to Avoid

1. **Missing Relationships**: Ensure all foreign keys reference existing records
2. **Invalid Status Values**: Only use predefined status enums
3. **Time Format Issues**: Use consistent time format (HH:MM:SS)
4. **Day of Week**: Use 0-6 range (0 = Sunday, 1 = Monday, etc.)
5. **Role Consistency**: Ensure users have correct roles for their relationships

## Next Steps

1. Create seed data following the structure above
2. Test the API endpoint with the seeded data
3. Verify the dashboard displays correctly
4. Add more realistic data as needed for testing
