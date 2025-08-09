# Notification System Implementation Summary

## Overview
A comprehensive in-app notification system has been implemented for the TA Scheduler application, providing real-time notifications for various TA-related events including assignments, updates, and removals.

## Architecture

### 1. Database Schema
- **Table**: `notifications`
- **Fields**:
  - `id`: Primary key
  - `channel`: Notification channel (email, in-app)
  - `recipientId`: User ID receiving the notification
  - `title`: Notification title
  - `body`: Notification content
  - `isRead`: Read status boolean
  - `createdAt`: Timestamp

### 2. Core Components

#### A. Notification Service (`src/lib/notifications/notificationService.ts`)
- **Purpose**: Centralized service for sending various types of notifications
- **Key Methods**:
  - `sendNotification(data: NotificationData)`
  - `notifyTAAssignment(allocationId, assignedBy)`
  - `notifyTAAssignmentUpdate(allocationId, updatedBy, changes)`
  - `notifyTAAssignmentRemoval(allocationId, removedBy)`
  - `notifyTARequestSubmitted(requestId, submittedBy)`
  - `notifyTAApplicationSubmitted(applicationId)`
  - `notifyTAApplicationStatusChange(applicationId, newStatus)`

#### B. TA Duty Notification Utilities (`src/lib/notifications/taDutyNotification.ts`)
- **Purpose**: Specialized notification functions for TA duty operations
- **Functions**:
  - `notifyDutyAssigned()`: Sends notification when a duty is assigned
  - `notifyDutyRemoved()`: Sends notification when a duty is removed
  - `notifyDutyUpdated()`: Sends notification when a duty is updated with change details

#### C. React Hook (`src/lib/hooks/useNotifications.ts`)
- **Purpose**: Frontend state management for notifications
- **Features**:
  - Manages notifications array, unread count, loading state
  - `fetchNotifications()`: Retrieves notifications with pagination
  - `markAsRead()`: Marks specific notification as read
  - `markAllAsRead()`: Marks all notifications as read
  - `fetchUnreadCount()`: Polls for unread count every 30 seconds

## API Endpoints

### 1. Notifications API (`src/app/api/notifications/route.ts`)
- **GET**: Fetch notifications for authenticated user
  - Supports `limit`, `offset`, `unreadOnly` parameters
  - Returns `unreadCount` and `total`
- **POST**: Create new notification (requires `ta_scheduler` or `admin` role)
- **PATCH**: Mark notifications as read
  - Supports marking specific `notificationIds` or `markAllAsRead`

### 2. TA Assignment API (`src/app/api/ta-assigning/assign/route.ts`)
- **POST**: Creates TA allocation + notification
- **PUT**: Updates TA allocation + notification
- **DELETE**: Removes TA allocation + notification

### 3. TA Application API (`src/app/api/ta-workflow/submit-application/route.ts`)
- **POST**: Submits application + notification

### 4. TA Duties API (`src/app/api/calendar/courses/duties/route.ts`)
- **POST**: Assigns duty + notification
- **PATCH**: Updates duty + notification (with change detection)
- **DELETE**: Removes duty + notification

## Frontend Components

### 1. NotificationsButton (`src/components/NotificationsButton.tsx`)
- **Purpose**: Bell icon button with unread count badge
- **Features**:
  - Displays unread count
  - Toggles notification menu
  - Uses `useNotifications` hook

### 2. NotificationsMenu (`src/components/NotificationsMenu.tsx`)
- **Purpose**: Dropdown menu displaying notifications
- **Features**:
  - Shows up to 10 recent notifications
  - Individual "Mark as read" buttons
  - "Mark all as read" functionality
  - Truncated notification text
  - Formatted timestamps
  - Smooth animations with framer-motion

### 3. Integration in Sidebar (`src/components/ui/sidebar.tsx`)
- **Location**: Positioned next to MASHER logo in sidebar header
- **Visibility**: Available on all pages using sidebar layout

## Notification Events

### 1. TA Assignment Events
- **Assignment**: When a TA is assigned to a course/duty
- **Update**: When assignment details are modified
- **Removal**: When a TA assignment is removed

### 2. TA Application Events
- **Submission**: When a TA application is submitted
- **Status Change**: When application status changes

### 3. TA Request Events
- **Submission**: When a TA request is submitted

### 4. TA Duty Events
- **Assignment**: When a specific duty is assigned to a TA
- **Update**: When duty details are modified (with specific change tracking)
- **Removal**: When a duty assignment is removed

## Key Features

### 1. Decoupled Architecture
- Notification logic separated from API routes
- Reusable notification utilities
- Clean separation of concerns

### 2. Error Resilience
- Notifications don't block core operations
- Graceful error handling
- Fallback mechanisms

### 3. Real-time Updates
- Polling for unread count every 30 seconds
- Immediate UI updates
- Optimistic updates for read status

### 4. User Experience
- In-app menu (no separate page)
- Unread count badges
- Smooth animations
- Responsive design

### 5. Change Detection
- Smart detection of actual changes in duty updates
- Detailed change descriptions in notifications
- Prevents unnecessary notifications

## Testing

### 1. Unit Tests (`src/tests/notifications.test.ts`)
- Tests for `NotificationService` methods
- Mocked database interactions
- Error handling verification

### 2. Component Tests (`src/tests/ui/components/NotificationsButton.test.tsx`)
- Tests for `NotificationsButton` component
- Menu opening/closing behavior
- Unread count display

## Configuration

### 1. Email Service
- Currently using placeholder email addresses
- TODO: Implement actual email lookup from database
- TODO: Configure email service provider

### 2. Notification Channels
- Currently supports email and in-app notifications
- Extensible for future channels (SMS, push notifications)

## Future Enhancements

### 1. Email Integration
- Implement actual email service (SendGrid, AWS SES, etc.)
- Email templates for different notification types
- Email preference settings

### 2. Push Notifications
- Browser push notifications
- Mobile app notifications
- Notification preferences

### 3. Advanced Features
- Notification categories/filtering
- Notification scheduling
- Bulk notification operations
- Notification analytics

## Files Modified/Created

### New Files
- `src/lib/notifications/notificationService.ts`
- `src/lib/notifications/taDutyNotification.ts`
- `src/lib/hooks/useNotifications.ts`
- `src/components/NotificationsButton.tsx`
- `src/components/NotificationsMenu.tsx`
- `src/app/api/notifications/route.ts`
- `src/tests/notifications.test.ts`
- `src/tests/ui/components/NotificationsButton.test.tsx`
- `docs/notifications/README.md`

### Modified Files
- `src/app/api/ta-assigning/assign/route.ts`
- `src/app/api/ta-workflow/submit-application/route.ts`
- `src/app/api/calendar/courses/duties/route.ts`
- `src/components/ui/sidebar.tsx`
- `src/app/instructor/page.tsx`

## Integration Points

### 1. Database
- Notifications table for storing notification records
- Integration with existing TA-related tables

### 2. Authentication
- Role-based access control for notification creation
- User-specific notification retrieval

### 3. Frontend State
- React hooks for state management
- Real-time updates and polling

### 4. API Routes
- Seamless integration with existing CRUD operations
- Non-blocking notification sending

## Performance Considerations

### 1. Database Queries
- Optimized queries with proper joins
- Pagination for large notification lists
- Indexed fields for fast retrieval

### 2. Frontend Performance
- Debounced polling to prevent excessive requests
- Efficient state updates
- Optimized re-renders

### 3. Error Handling
- Non-blocking notification failures
- Graceful degradation
- Comprehensive error logging

## Security

### 1. Authorization
- Role-based access for notification creation
- User-specific notification access
- Input validation and sanitization

### 2. Data Protection
- Secure notification content
- Privacy-compliant data handling
- Audit trail for sensitive operations

## Maintenance

### 1. Code Organization
- Modular architecture for easy maintenance
- Clear separation of concerns
- Comprehensive documentation

### 2. Testing Strategy
- Unit tests for core functionality
- Component tests for UI behavior
- Integration tests for API endpoints

### 3. Monitoring
- Error logging and monitoring
- Performance metrics
- User feedback collection

---

*This document provides a comprehensive overview of the notification system implementation. For detailed technical specifications, refer to the individual component files and the main notifications README.* 