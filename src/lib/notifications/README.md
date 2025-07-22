# Notification System

This directory contains the notification system for the TA Scheduler application. The system automatically generates notifications for instructors based on various events and deadlines.

## Overview

The notification system consists of several components:

- **NotificationService**: Core service that creates notifications based on database events
- **NotificationScheduler**: Manages scheduled notification checks
- **API Endpoints**: REST endpoints for triggering and managing notifications
- **Frontend Component**: NotificationsButton component for displaying notifications

## Features

### For Instructors

The system automatically generates the following notifications for instructors:

1. **Deadline Reminders**
   - TA request submission deadlines approaching (1 week, 3 days, 1 day)
   - Course offering end dates approaching

2. **Allocation Notifications**
   - TA assignment confirmations
   - Final allocation notices when TAs are assigned

3. **Status Change Notifications**
   - TA request status changes (submitted, partially filled, filled, cancelled)
   - Real-time updates on request processing

4. **Term Deadlines**
   - Term start date reminders (1 month, 1 week)
   - Preparation reminders for upcoming terms

## Database Tables Connected

The notification system monitors the following tables:

| Table | Purpose | Notification Triggers |
|-------|---------|---------------------|
| `ta_requests` | TA requests from instructors | Status changes, deadline reminders |
| `ta_allocations` | TA assignments | Assignment confirmations, final allocation notices |
| `course_offerings` | Course offerings | Deadline reminders, course status changes |
| `terms` | Academic terms | Term start reminders, preparation deadlines |
| `notifications` | Notification storage | All notification data |
| `users` | User information | Recipient identification |
| `roles` | User roles | Instructor identification |

## API Endpoints

### GET `/api/notifications`
- **Purpose**: Fetch notifications for the current user
- **Authentication**: Required (JWT token)
- **Response**: List of user's notifications

### POST `/api/notifications`
- **Purpose**: Mark notifications as read
- **Authentication**: Required (JWT token)
- **Body**: `{ notificationId?: string }` (optional - if not provided, marks all as read)

### POST `/api/notifications/trigger`
- **Purpose**: Manually trigger notification checks
- **Authentication**: Required (admin or ta_scheduler role)
- **Response**: Success status of notification checks

### GET `/api/notifications/scheduler`
- **Purpose**: Get scheduler status
- **Authentication**: Required (admin role)
- **Response**: Status of all scheduled jobs

### POST `/api/notifications/scheduler`
- **Purpose**: Manage notification scheduler
- **Authentication**: Required (admin role)
- **Body**: `{ action: 'start' | 'stop', type?: 'daily' | 'hourly' | 'weekly' }`

## Usage

### Running Notifications Manually

```bash
# Run notification checks manually
npm run notifications:run
```

### Starting the Scheduler

```javascript
import { notificationScheduler } from './lib/notifications/scheduler';

// Start all schedulers
notificationScheduler.startAll();

// Start specific schedulers
notificationScheduler.startDailyChecks();
notificationScheduler.startHourlyChecks();
notificationScheduler.startWeeklyChecks();
```

### Using the API

```javascript
// Trigger notifications manually
const response = await fetch('/api/notifications/trigger', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
});

// Start scheduler
const response = await fetch('/api/notifications/scheduler', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({ action: 'start' }),
});
```

## Scheduling

The system supports three types of scheduled checks:

1. **Daily Checks** (every 24 hours)
   - Deadline reminders
   - Term deadline notifications
   - All notification types

2. **Hourly Checks** (every hour)
   - Status change notifications
   - Allocation notifications
   - Real-time updates

3. **Weekly Checks** (every 7 days)
   - Term deadline notifications
   - Long-term reminders

## Notification Types

### Deadline Reminders
- **Trigger**: Course offering end dates approaching
- **Recipients**: All instructors
- **Timing**: 1 week, 3 days, and 1 day before deadline
- **Content**: Reminder to submit TA requests

### Allocation Notifications
- **Trigger**: TA assigned to course
- **Recipients**: Instructor who made the request
- **Timing**: Immediately when allocation is confirmed
- **Content**: Confirmation of TA assignment with hours

### Status Change Notifications
- **Trigger**: TA request status changes
- **Recipients**: Instructor who made the request
- **Timing**: Immediately when status changes
- **Content**: Status update with relevant details

### Term Deadlines
- **Trigger**: Term start dates approaching
- **Recipients**: All instructors
- **Timing**: 1 month and 1 week before term starts
- **Content**: Reminder to prepare TA requests

## Frontend Integration

The NotificationsButton component automatically:
- Fetches notifications from the API
- Shows unread notification count
- Displays notifications in a dropdown
- Marks notifications as read when clicked
- Updates in real-time

## Configuration

The notification system can be configured by modifying the timing parameters in `notificationService.ts`:

```typescript
// Deadline reminder thresholds
const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
const oneDayFromNow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
```

## Error Handling

The system includes comprehensive error handling:
- Database connection errors
- Authentication failures
- Invalid notification data
- Scheduler failures

All errors are logged and the system continues to function even if individual notifications fail.

## Testing

To test the notification system:

1. **Manual Testing**: Run `npm run notifications:run`
2. **API Testing**: Use the trigger endpoint to manually run checks
3. **Scheduler Testing**: Start schedulers and monitor logs
4. **Frontend Testing**: Check NotificationsButton component behavior

## Monitoring

Monitor the notification system through:
- Console logs (detailed logging of all operations)
- API endpoint responses
- Database notification table
- Scheduler status endpoint 