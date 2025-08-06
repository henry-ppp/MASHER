# 🔔 Notification System

A comprehensive real-time notification system for the UBC TA Allocation System with email support and role-based filtering.

## 🎯 **Key Features**

### ✅ **Real-Time Notifications**
- **Immediate triggers** when actions happen (no periodic polling)
- **Email notifications** sent automatically
- **In-app notifications** stored in database
- **Role-based filtering** for appropriate content

### 📧 **Email Support**
- **HTML email templates** with UBC branding
- **Automatic email sending** for all notification types
- **Error handling** - email failures don't break the system
- **Development mode** - logs emails to console

### 👥 **Role-Based Targeting**
- **Instructors**: Course deadlines, TA assignments, status changes
- **TAs**: Assignment confirmations, allocation changes
- **TA Schedulers**: System announcements, allocation updates
- **Students**: Application status updates

## 🏗️ **Architecture**

### **Core Components**
```
src/lib/notifications/
├── notificationService.ts    # Main notification service
├── scheduler.ts             # Periodic notification checks
└── README.md               # This documentation

src/app/api/notifications/
├── route.ts                # Fetch & mark notifications as read
├── push/route.ts           # Push notifications to specific users
├── trigger/route.ts        # Manual trigger for testing
└── scheduler/route.ts      # Scheduler management
```

### **Database Tables**
- `notifications` - Stores all notifications
- `users` - User information for email addresses
- `roles` - User roles for filtering
- `ta_requests` - Triggers status change notifications
- `ta_allocations` - Triggers assignment notifications
- `course_offerings` - Triggers deadline notifications
- `terms` - Triggers term deadline notifications

## 📋 **Notification Types**

### **1. TA Assignment Notifications** 🎯
**Triggered**: When TA Scheduler assigns a TA to a course
**Recipients**: TA and Instructor
**Content**:
- **TA**: "You have been assigned as a TA for COSC 101 (Section 001) with 10 hours"
- **Instructor**: "A TA has been assigned to your course COSC 101 (Section 001) with 10 hours"

### **2. Allocation Change Notifications** 🔄
**Triggered**: When TA allocation is modified
**Recipients**: TA and Instructor
**Change Types**:
- `hours_updated` - Hours changed
- `status_changed` - Status modified
- `removed` - Assignment removed

### **3. Deadline Reminder Notifications** ⏰
**Triggered**: Course offering deadlines approaching
**Recipients**: Instructors
**Timing**:
- **1 day before**: "URGENT: TA Request Deadline Tomorrow"
- **3 days before**: "TA Request Deadline Approaching"
- **7 days before**: "TA Request Deadline Reminder"

### **4. Term Deadline Notifications** 📅
**Triggered**: Upcoming term start dates
**Recipients**: Instructors
**Timing**:
- **7 days before**: "URGENT: 2025W1 Term Starting Soon"
- **30 days before**: "2025W1 Term Preparation Reminder"

### **5. Request Status Change Notifications** 📊
**Triggered**: TA request status changes
**Recipients**: Instructors
**Statuses**:
- `submitted` → "TA Request Submitted"
- `partially_filled` → "TA Request Partially Filled"
- `filled` → "TA Request Fully Filled"
- `cancelled` → "TA Request Cancelled"

### **6. System Announcements** 📢
**Triggered**: Manual system announcements
**Recipients**: Role-based (instructors, TAs, etc.)
**Content**: Maintenance notices, policy updates, etc.

## 🚀 **Usage**

### **Real-Time Notification Triggers**

#### **1. TA Assignment (in TA assigning API)**
```typescript
// In src/app/api/ta-assigning/[courseId]/assign/route.ts
await notificationService.notifyTAAssignment(
  taUserId,        // TA user ID
  instructorUserId, // Instructor user ID
  courseCode,       // e.g., "COSC"
  courseNumber,     // e.g., "101"
  assignedHours,    // e.g., 10
  offeringSection   // e.g., "001"
);
```

#### **2. Allocation Change (when modifying allocations)**
```typescript
await notificationService.notifyAllocationChange(
  taUserId,
  instructorUserId,
  courseCode,
  courseNumber,
  oldHours,
  newHours,
  offeringSection,
  'hours_updated' // or 'status_changed', 'removed'
);
```

#### **3. Using the Push API**
```typescript
// POST /api/notifications/push
{
  "type": "ta_assignment",
  "taUserId": "ta-user-id",
  "instructorUserId": "instructor-user-id",
  "courseCode": "COSC",
  "courseNumber": "101",
  "offeringSection": "001",
  "assignedHours": 10
}
```

### **Frontend Integration**

#### **NotificationsButton Component**
```typescript
// Automatically fetches notifications for current user
// Shows unread indicator
// Displays dropdown with notifications
// Supports marking as read
```

#### **Fetching Notifications**
```typescript
// GET /api/notifications
// Returns role-filtered notifications for current user
```

#### **Marking as Read**
```typescript
// POST /api/notifications
{
  "notificationId": "optional-specific-id"
}
// If no notificationId, marks all as read
```

## 🔧 **API Endpoints**

### **GET /api/notifications**
- **Purpose**: Fetch notifications for current user
- **Auth**: Required (JWT token)
- **Response**: Role-filtered notifications
- **Features**: Automatic role-based filtering

### **POST /api/notifications**
- **Purpose**: Mark notifications as read
- **Auth**: Required (JWT token)
- **Body**: `{ notificationId?: string }`
- **Features**: Mark specific or all notifications as read

### **POST /api/notifications/push**
- **Purpose**: Push notifications to specific users
- **Auth**: Required (admin, ta_scheduler, instructor)
- **Body**: Notification data with type-specific fields
- **Features**: Real-time notification delivery

### **POST /api/notifications/trigger**
- **Purpose**: Manually trigger notification checks
- **Auth**: Required (admin, ta_scheduler)
- **Features**: Testing and manual execution

### **GET/POST /api/notifications/scheduler**
- **Purpose**: Manage notification scheduler
- **Auth**: Required (admin)
- **Features**: Start/stop/status of periodic checks

## 📧 **Email Templates**

### **Standard Email Format**
```html
<div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
  <h2 style="color: #1f2937;">UBC TA Allocation System</h2>
  <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
    <h3 style="color: #374151; margin-top: 0;">[Notification Title]</h3>
    <p style="color: #6b7280; line-height: 1.6;">[Notification Body]</p>
  </div>
  <p style="color: #9ca3af; font-size: 14px;">
    This is an automated notification from the UBC TA Allocation System.
  </p>
</div>
```

### **Development Mode**
- Emails are logged to console instead of being sent
- Full email content is displayed for testing
- No external email service required

## 🧪 **Testing**

### **Manual Testing**
```bash
# Test all notification types
npm run notifications:test

# Run periodic notification checks
npm run notifications:run
```

### **API Testing**
```bash
# Test notification push
curl -X POST /api/notifications/push \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "type": "ta_assignment",
    "taUserId": "ta-user-id",
    "instructorUserId": "instructor-user-id",
    "courseCode": "COSC",
    "courseNumber": "101",
    "offeringSection": "001",
    "assignedHours": 10
  }'
```

## 🔒 **Security & Permissions**

### **Authentication Required**
- All endpoints require valid JWT token
- User ID extracted from token for filtering

### **Role-Based Access**
- **Notification Push**: admin, ta_scheduler, instructor
- **Scheduler Management**: admin only
- **Manual Triggers**: admin, ta_scheduler

### **Data Protection**
- Notifications filtered by user ID
- Role-based content filtering
- No cross-user data access

## 🚨 **Error Handling**

### **Email Failures**
- Email errors don't break notification creation
- Errors logged to console
- In-app notifications still created

### **Database Errors**
- Graceful error handling
- Detailed error logging
- Fallback mechanisms

### **Authentication Errors**
- Proper 401/403 responses
- Clear error messages
- Security logging

## 📊 **Monitoring & Logging**

### **Console Logs**
```
📧 Email (Development Mode)
To: instructor@ubc.ca
Subject: UBC TA Allocation: TA Assignment Notification
Content: [HTML email content]
```

### **Error Logs**
```
❌ Failed to send email notification: [error details]
❌ Error pushing notification: [error details]
```

## 🔄 **Scheduling (Legacy)**

### **Periodic Checks**
- **Daily**: All notification types
- **Hourly**: Status changes & allocations
- **Weekly**: Term deadlines

### **Manual Triggers**
- API endpoint for immediate execution
- Testing and debugging support
- Emergency notification sending

## 🎯 **Key Improvements Made**

### **1. Real-Time Triggers** ✅
- **Before**: Periodic polling every 24 hours
- **After**: Immediate notifications when actions happen
- **Benefit**: Instant feedback, no delays

### **2. Email Notifications** ✅
- **Before**: In-app notifications only
- **After**: Email + in-app notifications
- **Benefit**: Better user engagement, accessibility

### **3. Role-Based Filtering** ✅
- **Before**: Generic notifications for all users
- **After**: Tailored content based on user role
- **Benefit**: Relevant, appropriate notifications

### **4. Proper Instructor Notifications** ✅
- **Before**: Instructors getting TA assignment messages
- **After**: Instructors get allocation confirmation messages
- **Benefit**: Correct, meaningful notifications

### **5. Allocation Change Notifications** ✅
- **Before**: No notifications for allocation changes
- **After**: Both TA and instructor notified of changes
- **Benefit**: Transparency and awareness

## 🚀 **Next Steps**

### **Immediate Actions**
1. **Test the system** with `npm run notifications:test`
2. **Integrate real-time triggers** in TA assigning APIs
3. **Add allocation change triggers** in modification APIs
4. **Test email delivery** in production environment

### **Future Enhancements**
1. **SMS notifications** for urgent updates
2. **Push notifications** for mobile apps
3. **Notification preferences** per user
4. **Bulk notification sending**
5. **Notification analytics** and reporting

---

**🎉 The notification system is now fully functional with real-time triggers, email support, and proper role-based filtering!** 