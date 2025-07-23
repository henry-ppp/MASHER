# Real-Time TA Allocation Notifications

This document explains how the real-time notification system works for TA allocation changes in the UBC TA Allocation System.

## Overview

The system provides instant notifications to TAs when their allocations are modified by TA Schedulers. Notifications are sent both in-app and via email to ensure TAs are immediately aware of any changes to their assignments.

## How It Works

### 1. Real-Time Triggers

When a TA Scheduler makes changes to TA allocations through the TA Scheduler interface, the following actions trigger immediate notifications:

- **Hours Updated**: When assigned hours are changed
- **Status Changed**: When allocation status changes (pending → accepted, etc.)
- **TA Removed**: When a TA is removed from an allocation

### 2. API Endpoints

The following API endpoints handle TA allocation modifications with built-in notification triggers:

#### `/api/ta-assigning/[courseId]/modify-allocation` (PUT)
A comprehensive endpoint that handles all allocation modifications:

```typescript
// Request body
{
  "applicantId": "ta-user-id",
  "offeringId": "offering-id", 
  "action": "update_hours" | "update_status" | "remove",
  "data": {
    "newHours": 15,        // for update_hours
    "newStatus": "accepted" // for update_status
  }
}
```

#### `/api/ta-assigning/[courseId]/remove` (DELETE)
Legacy endpoint for removing TAs (now triggers notifications)

### 3. Notification Types

The system sends different types of notifications based on the action:

#### Hours Updated
- **Title**: "TA Hours Updated"
- **Message**: "Your hours for CPSC 110 Section 101 have been updated from 10 to 15 hours per week."
- **Email**: Includes course details and hour changes

#### Status Changed  
- **Title**: "TA Assignment Status Changed"
- **Message**: "Your assignment status for CPSC 110 Section 101 has been changed to 'accepted'."
- **Email**: Includes course details and new status

#### TA Removed
- **Title**: "TA Assignment Removed"
- **Message**: "Your assignment for CPSC 110 Section 101 has been removed."
- **Email**: Includes course details and removal reason

### 4. Notification Channels

Notifications are sent through multiple channels:

1. **In-App Notifications**: Stored in the database and displayed in the notification dropdown
2. **Email Notifications**: Sent immediately to the TA's UBC email address
3. **Real-Time Updates**: Frontend polls for new notifications every 30 seconds

## Frontend Integration

### Notification Button
The notification button appears on:
- TA Dashboard (`/dashboard`)
- TA Application pages (`/ta-application/*`)
- TA Assigning pages (`/ta-assigning/*`)

### Real-Time Updates
The frontend automatically:
- Fetches new notifications every 30 seconds
- Updates the notification count badge
- Shows unread notifications in the dropdown
- Marks notifications as read when clicked

## Database Schema

### Notifications Table
```sql
CREATE TABLE notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  recipient_id UUID REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR NOT NULL, -- 'in_app', 'email', 'sms', 'push'
  title VARCHAR(256) NOT NULL,
  body TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Notification Preferences Table
```sql
CREATE TABLE notification_preferences (
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  channel VARCHAR NOT NULL,
  is_enabled BOOLEAN DEFAULT TRUE,
  PRIMARY KEY (user_id, channel)
);
```

## Testing

### Test Scripts

1. **Test Allocation Notifications**:
   ```bash
   npm run notifications:test-allocation
   ```
   This tests all three notification types (hours, status, removal)

2. **Debug Notifications**:
   ```bash
   npm run notifications:debug
   ```
   Shows all users, roles, and their notifications

3. **Clear Notifications**:
   ```bash
   npm run notifications:clear
   ```
   Removes all notifications and creates test ones

### Manual Testing

1. **As TA Scheduler**:
   - Go to TA Assigning page
   - Modify a TA's hours or status
   - Check that notification appears in TA's dashboard

2. **As TA**:
   - Check notification button for new notifications
   - Verify email notifications are received
   - Mark notifications as read

## Error Handling

The notification system is designed to be resilient:

- **Email Failures**: Don't break the allocation operation
- **Database Errors**: Logged but don't prevent notifications
- **Invalid Data**: Validated before sending notifications
- **Missing Users**: Gracefully handled with error logging

## Configuration

### Environment Variables
```env
# Email configuration (for email notifications)
SMTP_HOST=smtp.ubc.ca
SMTP_PORT=587
SMTP_USER=your-email@ubc.ca
SMTP_PASS=your-password

# Notification settings
NOTIFICATION_POLL_INTERVAL=30000  # 30 seconds
EMAIL_NOTIFICATIONS_ENABLED=true
```

### Notification Preferences
Users can control their notification preferences:
- Enable/disable email notifications
- Enable/disable in-app notifications
- Set notification frequency

## Security

- **Authentication**: All endpoints require valid JWT tokens
- **Authorization**: Only TA Schedulers can modify allocations
- **Rate Limiting**: Email notifications are rate-limited
- **Data Validation**: All input is validated before processing

## Monitoring

The system logs all notification activities:
- Notification creation
- Email sending attempts
- Failed notifications
- User interaction with notifications

## Future Enhancements

1. **Push Notifications**: Mobile app notifications
2. **SMS Notifications**: Text message alerts
3. **Webhook Integration**: External system notifications
4. **Notification Templates**: Customizable message templates
5. **Bulk Notifications**: Send to multiple TAs at once

## Troubleshooting

### Common Issues

1. **Notifications not appearing**:
   - Check notification preferences
   - Verify user roles
   - Check database connectivity

2. **Email not received**:
   - Check SMTP configuration
   - Verify email address in database
   - Check spam folder

3. **Real-time updates not working**:
   - Check frontend polling interval
   - Verify API endpoint responses
   - Check browser console for errors

### Debug Commands

```bash
# Check notification service
npm run notifications:debug

# Test allocation notifications
npm run notifications:test-allocation

# Clear and reset notifications
npm run notifications:clear
```

## API Reference

### Notification Service Methods

```typescript
// Send allocation change notification
await notificationService.notifyAllocationChange(
  taUserId: string,
  courseCode: string,
  courseNumber: string,
  oldHours: number,
  newHours: number,
  offeringSection: string,
  changeType: 'hours_updated' | 'status_changed' | 'removed'
);

// Create custom notification
await notificationService.createNotification({
  recipientId: string,
  title: string,
  body: string,
  channel: 'in_app' | 'email' | 'sms' | 'push'
});

// Get user notifications
const notifications = await notificationService.getUserNotifications(userId);

// Mark notification as read
await notificationService.markNotificationAsRead(userId, notificationId);
```

This real-time notification system ensures TAs are immediately informed of any changes to their allocations, improving communication and reducing confusion in the TA assignment process. 