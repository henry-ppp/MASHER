# Testing TA Allocation Notifications

This guide explains how to test the real-time notification system for TA allocation changes.

## Overview

The notification system should automatically notify TAs when their allocations are modified by TA Schedulers. This includes:
- Hours updates
- Status changes  
- Assignment removals

## Prerequisites

1. **Database seeded**: Run the seed scripts to populate test data
2. **Server running**: Start the development server
3. **Test users available**: Ensure TA users exist in the database

## Test Users

The system includes these test users:
- **TA Users**: `ta1@ubc.ca`, `ta2@ubc.ca`, `ta3@ubc.ca`, `ta4@ubc.ca`
- **TA Scheduler**: `ta_scheduler@ubc.ca`
- **Instructors**: `faculty1@ubc.ca`, `faculty2@ubc.ca`, `faculty3@ubc.ca`

## Testing Steps

### 1. Manual Testing

#### Step 1: Login as TA Scheduler
1. Go to `/login`
2. Login with `ta_scheduler@ubc.ca` (password: `password`)
3. Navigate to TA Assigning page

#### Step 2: Modify TA Allocation
1. Select a course (e.g., CPSC 110)
2. Find a TA assignment
3. Modify hours, status, or remove the assignment
4. Save changes

#### Step 3: Check TA Dashboard
1. Login as TA user (e.g., `ta1@ubc.ca`)
2. Go to `/dashboard`
3. Look for notification button (bell icon)
4. Check if red dot appears (indicates unread notifications)
5. Click notification button to see dropdown
6. Verify notification details

### 2. Automated Testing

#### Test Scripts

```bash
# Test allocation notifications
npm run notifications:test-ta-allocation

# Test all notification types
npm run notifications:test-allocation

# Debug notifications
npm run notifications:debug

# Clear and reset notifications
npm run notifications:clear
```

#### API Testing

Test the notifications API endpoint:

```bash
# Get notifications (requires JWT token)
curl -X GET http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json"

# Mark notification as read
curl -X POST http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <your-jwt-token>" \
  -H "Content-Type: application/json" \
  -d '{"notificationId": "notification-id"}'
```

### 3. Real-Time Testing

#### Frontend Polling
The notification button automatically polls for new notifications every 30 seconds.

To test real-time updates:
1. Open TA dashboard in one browser tab
2. Make allocation changes in another tab (as TA Scheduler)
3. Wait up to 30 seconds for notification to appear
4. Verify notification appears without page refresh

#### Manual Trigger
To manually trigger a notification for testing:

```bash
# Run the test script
npm run notifications:test-ta-allocation
```

This will create a test notification for `ta1@ubc.ca`.

## Expected Behavior

### Notification Button
- **No notifications**: Shows bell icon only
- **Unread notifications**: Shows bell icon with red dot
- **Click to open**: Shows dropdown with notifications list

### Notification Dropdown
- **Header**: "Notifications" with "Mark all read" button
- **List**: Shows notifications with title, body, timestamp
- **Unread**: Blue background for unread notifications
- **Actions**: "Mark as read" button for individual notifications

### Notification Content
For allocation changes, notifications should show:
- **Title**: "TA Assignment Updated" / "TA Assignment Status Changed" / "TA Assignment Removed"
- **Body**: Course details, section, and change information
- **Timestamp**: When the change occurred

## Troubleshooting

### No Notifications Appearing

1. **Check database**:
   ```bash
   npm run notifications:debug
   ```

2. **Verify user roles**:
   - TA users should have `'ta'` role
   - Check if notifications exist for the user

3. **Check API endpoint**:
   - Verify `/api/notifications` returns data
   - Check authentication token

4. **Check frontend**:
   - Open browser console for errors
   - Verify notification button is polling

### Notifications Not Real-Time

1. **Check polling interval**: Should be 30 seconds
2. **Verify API responses**: Check network tab
3. **Check authentication**: Ensure token is valid

### Wrong Notifications

1. **Check user roles**: Verify correct role filtering
2. **Check notification content**: Verify correct recipient
3. **Clear test data**: Run clear script and retest

## Debug Commands

```bash
# Check all users and their notifications
npm run notifications:debug

# Test specific allocation notification
npm run notifications:test-ta-allocation

# Clear all notifications and create test ones
npm run notifications:clear
```

## Database Queries

To manually check notifications in the database:

```sql
-- Check all notifications
SELECT * FROM notifications ORDER BY created_at DESC;

-- Check notifications for specific user
SELECT * FROM notifications 
WHERE recipient_id = 'user-id' 
ORDER BY created_at DESC;

-- Check user roles
SELECT u.ubc_email, r.role 
FROM users u 
JOIN roles r ON u.id = r.user_id 
WHERE u.ubc_email = 'ta1@ubc.ca';
```

## Common Issues

### Issue: Notifications not showing for TA users
**Solution**: Check if user has `'ta'` role in database

### Issue: Notifications not updating in real-time
**Solution**: Check browser console for errors, verify polling is working

### Issue: Wrong notifications showing
**Solution**: Clear notifications and retest with fresh data

### Issue: API returning 401 errors
**Solution**: Check JWT token validity and authentication

## Performance Testing

### Load Testing
To test notification performance with multiple users:

```bash
# Create multiple test notifications
for i in {1..10}; do
  npm run notifications:test-ta-allocation
done
```

### Memory Testing
Monitor memory usage when:
- Many notifications exist
- Multiple users are logged in
- Real-time polling is active

## Security Testing

### Authentication
- Test with invalid tokens
- Test with expired tokens
- Test with missing tokens

### Authorization
- Verify TAs only see their notifications
- Verify instructors only see instructor notifications
- Test cross-user notification access

## Future Enhancements

1. **Push notifications**: Real-time browser notifications
2. **Email notifications**: Automatic email alerts
3. **Notification preferences**: User-configurable settings
4. **Notification history**: Archive old notifications
5. **Bulk operations**: Mark multiple notifications as read

This testing guide ensures the notification system works correctly and provides a smooth user experience for TAs and TA Schedulers. 