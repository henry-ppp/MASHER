# Database Seed Management System

A comprehensive seed data management system for the TA Allocation System, providing development and testing data for all database tables.

## Overview

This system provides a web interface and API endpoints to manage test data across all database schemas. It's designed to be:
- **Environment-aware**: Only works in development mode
- **Idempotent**: Can be run multiple times safely
- **Comprehensive**: Covers all database tables and relationships
- **User-friendly**: Web interface with organized cards and bulk operations

## System Status

✅ **FULLY OPERATIONAL** - All endpoints are working and tested
- Web interface accessible at `http://localhost:30001/seed`
- All API endpoints responding correctly
- Database connection established and functional
- Real-time data counts displayed

## Data Types

### Core Data
- **Users**: Test users with different roles (admin, faculty, TAs, students)
- **Academic Terms**: Academic terms and semesters
- **Courses**: Course definitions and metadata
- **Course Offerings**: Course offerings for specific terms
- **Course Meetings**: Lecture, tutorial, and lab schedules

### Workflow Data
- **TA Flow**: TA requests, applications, and allocations
- **Availability Blocks**: User availability schedules

### Supporting Data
- **Documents**: Uploaded files and documents
- **Feedback**: TA performance feedback and ratings
- **Notifications**: Notification preferences and messages
- **Audit Logs**: System audit trail and activity logs

## API Endpoints

### Core Data Endpoints
- `POST /api/seed/users` - Seed user data
- `GET /api/seed/users` - Get user count
- `DELETE /api/seed/users` - Delete user data

- `POST /api/seed/terms` - Seed academic terms
- `GET /api/seed/terms` - Get terms count
- `DELETE /api/seed/terms` - Delete terms data

- `POST /api/seed/courses` - Seed course data
- `GET /api/seed/courses` - Get courses data and count
- `DELETE /api/seed/courses` - Delete course data

- `POST /api/seed/offerings` - Seed course offerings
- `GET /api/seed/offerings` - Get offerings count
- `DELETE /api/seed/offerings` - Delete offerings data

- `POST /api/seed/meetings` - Seed course meetings
- `GET /api/seed/meetings` - Get meetings count
- `DELETE /api/seed/meetings` - Delete meetings data

### Workflow Data Endpoints
- `POST /api/seed/ta-flow` - Seed TA workflow data (requests, applications, allocations)
- `GET /api/seed/ta-flow` - Get TA workflow count
- `DELETE /api/seed/ta-flow` - Delete TA workflow data

- `POST /api/seed/availability` - Seed availability blocks
- `GET /api/seed/availability` - Get availability count
- `DELETE /api/seed/availability` - Delete availability data

### Supporting Data Endpoints
- `POST /api/seed/documents` - Seed document data
- `GET /api/seed/documents` - Get documents count
- `DELETE /api/seed/documents` - Delete document data

- `POST /api/seed/feedback` - Seed feedback data
- `GET /api/seed/feedback` - Get feedback count
- `DELETE /api/seed/feedback` - Delete feedback data

- `POST /api/seed/notifications` - Seed notification preferences and messages
- `GET /api/seed/notifications` - Get notifications count
- `DELETE /api/seed/notifications` - Delete notification data

- `POST /api/seed/audit` - Seed audit logs
- `GET /api/seed/audit` - Get audit count
- `DELETE /api/seed/audit` - Delete audit data

### Bulk Operations
- `DELETE /api/seed/delete` - Delete all seeded data in correct order

## Web Interface

Access the seed management interface at `http://localhost:30001/seed` in development mode.

### Features
- **Organized Cards**: Each data type has its own card with description
- **Real-time Counts**: Shows current record counts for each data type
- **Individual Operations**: Seed specific data types with one click
- **Bulk Operations**: Seed all data or delete all data with proper ordering
- **Progress Feedback**: Loading states and success/error notifications
- **Quick Actions**: Convenient buttons for common operations

### Usage
1. Navigate to `http://localhost:30001/seed` in your browser
2. View current data counts for each data type
3. Click "Seed Data" on individual cards to populate specific data
4. Use "Seed All Data" to populate the entire database
5. Use "Delete All Data" to clear all seeded data
6. Use "Refresh Counts" to update the display

## Data Dependencies

The system respects foreign key relationships and data dependencies:

### Seeding Order
1. Users (with roles)
2. Academic Terms
3. Courses
4. Course Offerings
5. Course Meetings
6. TA Flow (requires users and offerings)
7. Availability Blocks (requires users)
8. Documents (requires users and related entities)
9. Feedback (requires allocations and faculty users)
10. Notifications (requires users)
11. Audit Logs (requires users and related entities)

### Deletion Order
Reverse of seeding order to respect foreign key constraints.

## Test Data Details

### Users (12 records)
- **1 admin user**: admin@ubc.ca
- **3 faculty users**: faculty1@ubc.ca, faculty2@ubc.ca, faculty3@ubc.ca
- **5 TA users**: ta1@ubc.ca through ta5@ubc.ca
- **2 student users**: student1@ubc.ca, student2@ubc.ca
- **1 TA scheduler user**: scheduler@ubc.ca
- All users have hashed passwords (`password123`)
- Realistic UBC email addresses and contact information
- Avatar URLs using DiceBear API

### Academic Terms (4 records)
- **Winter Term 1, 2024** (2024W1): Sep 3 - Dec 20, 2024
- **Winter Term 2, 2024** (2024W2): Jan 6 - Apr 25, 2025
- **Summer Session, 2024** (2024S): May 6 - Aug 23, 2024
- **Winter Term 1, 2025** (2025W1): Sep 2 - Dec 19, 2025

### Courses (13 records)
- **Computer Science**: CPSC 110, 121, 210, 221, 310, 320
- **Mathematics**: MATH 100, 101, 200
- **Physics**: PHYS 101, 102
- **Statistics**: STAT 200, 251
- Realistic course descriptions and credit values

### TA Workflow
- **TA requests** with different statuses and requirements
- **TA applications** with CVs and cover letters
- **TA allocations** with assigned hours and statuses
- Realistic skills requirements and feedback

### Supporting Data
- **Availability blocks** across different days and times
- **Documents** (CVs and syllabi) with realistic file sizes
- **Feedback records** with ratings and comments
- **Notification preferences** per user (email, in-app, SMS, push)
- **Notifications** with realistic titles and content
- **Audit logs** tracking system activities

## Security Notes

- **Development Only**: All endpoints check `NODE_ENV` and reject requests in production
- **No Production Data**: This system is designed for development and testing only
- **Safe Operations**: All operations are idempotent and can be safely repeated

## Best Practices

1. **Seed in Order**: Always seed data in the recommended order to avoid foreign key constraint errors
2. **Test with Fresh Data**: Use "Delete All Data" followed by "Seed All Data" for clean testing
3. **Check Dependencies**: Ensure required data exists before seeding dependent tables
4. **Monitor Counts**: Use the real-time count display to verify seeding success

## Troubleshooting

### Common Issues
- **Foreign Key Errors**: Ensure parent data exists before seeding child data
- **Environment Errors**: Verify you're in development mode (`NODE_ENV !== 'production'`)
- **Database Connection**: Ensure database is running and accessible

### Error Messages
- "No users found. Please seed users first." - Seed users before other data
- "No course offerings found. Please seed offerings first." - Seed offerings before TA workflow
- "Seed endpoints are not available in production" - Switch to development mode

## Development

### Adding New Data Types
1. Add test data to `src/lib/seed-data.ts`
2. Create API endpoint in `src/app/api/seed/[type]/route.ts`
3. Update the seed page interface and data types array
4. Update this README with new endpoint documentation

### Modifying Test Data
Edit the test data arrays in `src/lib/seed-data.ts` to customize the generated data.

### Database Schema Changes
If the database schema changes, update the corresponding seed data structure and API endpoints to match the new schema.

## Testing

The system includes comprehensive testing:
- **UI Tests**: Component tests for the seed page interface
- **API Tests**: Backend endpoint tests (requires test database setup)
- **Integration Tests**: Full workflow testing

Run tests with:
```bash
npm run test
```

## Current Status

✅ **All systems operational**
- Database connection: ✅ Connected
- Web interface: ✅ Accessible at localhost:30001/seed
- API endpoints: ✅ All responding
- Data seeding: ✅ Working correctly
- Real-time counts: ✅ Displaying accurately