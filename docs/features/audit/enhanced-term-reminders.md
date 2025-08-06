# Enhanced Term Reminder System

## Overview

The Enhanced Term Reminder System automatically sends notifications to instructors about upcoming terms at specific intervals (30, 14, 7, 2, 1 days before term start). The system tracks notification history to prevent duplicates and handles cases where users log in between scheduled reminder days.

## Key Features

### 1. Scheduled Reminders
- **30 days before term start**: Initial preparation reminder
- **14 days before term start**: Early warning reminder
- **7 days before term start**: Week-before reminder
- **2 days before term start**: Final preparation reminder
- **1 day before term start**: Urgent reminder

### 2. Notification History Tracking
- Tracks which reminders have been sent to which users for each term
- Prevents duplicate notifications
- Enables intelligent reminder logic

### 3. Smart Reminder Logic
- If a user logs in on a scheduled day, they receive the appropriate reminder
- If a user logs in between scheduled days, they receive the last scheduled reminder they should have received
- Example: If a user logs in on day 28 (between 30 and 14), they receive the 30-day reminder

## Database Schema

### New Table: `term_reminder_history`

```sql
CREATE TABLE term_reminder_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  term_id UUID NOT NULL,
  term_code VARCHAR(15) NOT NULL,
  days_until_term INTEGER NOT NULL,
  reminder_type VARCHAR(20) NOT NULL,
  sent_at TIMESTAMP DEFAULT NOW(),
  notification_id UUID REFERENCES notifications(id) ON DELETE CASCADE
);
```

**Fields:**
- `user_id`: The user who received the reminder
- `term_id`: The term the reminder is for
- `term_code`: Term code (e.g., "2025-26-W1")
- `days_until_term`: Days remaining when the reminder was sent
- `reminder_type`: Type of reminder ("30_day", "14_day", "7_day", "2_day", "1_day")
- `sent_at`: When the reminder was sent
- `notification_id`: Reference to the actual notification record

## API Endpoints

### 1. Enhanced Term Deadline Notifications
**Endpoint:** `POST /api/test/trigger-term-reminders`

Triggers the enhanced notification system for all instructors. This endpoint:
- Checks upcoming terms (within 30 days)
- Determines which reminders should be sent to each instructor
- Sends notifications and records them in history
- Returns detailed information about the process

### 2. Individual User Reminder Check
**Endpoint:** `POST /api/notifications/check-term-reminders`

**Request Body:**
```json
{
  "userId": "user-uuid"
}
```

**Response:**
```json
{
  "message": "Term reminder check completed successfully",
  "data": {
    "userId": "user-uuid",
    "notificationsCount": 5,
    "unreadNotificationsCount": 2,
    "termReminderHistoryCount": 3,
    "recentNotifications": [...],
    "termReminderHistory": [...]
  }
}
```

## How It Works

### 1. Scheduled System Check
The system runs daily (or on a schedule) and:
1. Finds all terms starting within the next 30 days
2. For each instructor, checks if they should receive a reminder
3. Sends appropriate notifications and records them

### 2. User Login Check
When a user logs in:
1. System checks for upcoming terms
2. Determines which reminder (if any) should be sent
3. Sends the appropriate reminder and records it

### 3. Reminder Logic Algorithm

```typescript
function shouldSendReminder(userId, termId, daysUntilStart, reminderSchedule) {
  // Get last reminder sent to this user for this term
  const lastReminder = getLastReminder(userId, termId);
  
  if (!lastReminder) {
    // First reminder - send the first scheduled reminder that applies
    for (const scheduledDays of reminderSchedule) {
      if (daysUntilStart <= scheduledDays) {
        return { shouldSend: true, reminderType: `${scheduledDays}_day` };
      }
    }
  } else {
    // Check if we should send the next scheduled reminder
    for (const scheduledDays of reminderSchedule) {
      if (daysUntilStart <= scheduledDays && lastReminder.daysUntilTerm > scheduledDays) {
        return { shouldSend: true, reminderType: `${scheduledDays}_day` };
      }
    }
  }
  
  return { shouldSend: false };
}
```

## Example Scenarios

### Scenario 1: Normal Schedule
- Day 30: User receives 30-day reminder
- Day 14: User receives 14-day reminder
- Day 7: User receives 7-day reminder
- Day 2: User receives 2-day reminder
- Day 1: User receives 1-day reminder

### Scenario 2: User Logs In Late
- User doesn't log in until day 25
- System sends the 30-day reminder (the last scheduled reminder they should have received)
- Day 14: User receives 14-day reminder
- Day 7: User receives 7-day reminder
- etc.

### Scenario 3: User Logs In Between Scheduled Days
- User logs in on day 28 (between 30 and 14)
- System sends the 30-day reminder
- User logs in on day 5 (between 7 and 2)
- System sends the 7-day reminder

## Testing

### Manual Test
```bash
# Test the enhanced system
curl -X POST http://localhost:3000/api/test/trigger-term-reminders

# Test individual user check
curl -X POST http://localhost:3000/api/notifications/check-term-reminders \
  -H "Content-Type: application/json" \
  -d '{"userId": "user-uuid"}'
```

### Automated Test
```bash
# Run the test script
cd src
npx ts-node scripts/test-enhanced-term-reminders.ts
```

## Benefits

1. **No Duplicate Notifications**: System tracks what has been sent
2. **Intelligent Timing**: Users get appropriate reminders regardless of when they log in
3. **Flexible**: Handles various user login patterns
4. **Auditable**: Complete history of all reminders sent
5. **Scalable**: Efficient database queries and minimal processing

## Integration Points

### Login Integration
To integrate with user login, call the check-term-reminders endpoint:

```typescript
// In your login handler
async function handleUserLogin(userId: string) {
  // ... existing login logic ...
  
  // Check for term reminders
  try {
    const response = await fetch('/api/notifications/check-term-reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId })
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('Term reminders checked:', result.data);
    }
  } catch (error) {
    console.error('Error checking term reminders:', error);
  }
}
```

### Scheduled Integration
The system can be integrated with cron jobs or scheduled tasks:

```typescript
// Daily scheduled task
async function dailyReminderCheck() {
  try {
    await notificationService.createTermDeadlineNotifications();
    console.log('Daily term reminder check completed');
  } catch (error) {
    console.error('Error in daily reminder check:', error);
  }
}
```

## Configuration

The reminder schedule can be easily modified by changing the `reminderSchedule` array:

```typescript
// Default schedule
const reminderSchedule = [30, 14, 7, 2, 1];

// Custom schedule (e.g., 45, 30, 15, 7, 3, 1 days)
const customSchedule = [45, 30, 15, 7, 3, 1];
```

## Monitoring and Debugging

### Logs
The system provides detailed logging:
- `📅 Creating enhanced term deadline notifications...`
- `🔔 Sending 30_day reminder to instructor...`
- `📋 Term reminder history updated`

### Database Queries
Monitor the `term_reminder_history` table to track:
- Which users received which reminders
- When reminders were sent
- Reminder patterns and effectiveness

### Health Checks
Use the test endpoints to verify system functionality:
- Check notification counts
- Verify history records
- Test individual user scenarios 