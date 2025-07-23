import { db } from '../../db';
import { notifications, users, roles } from '../../db/schema';
import { taRequests, taAllocations } from '../../db/schema/taFlow';
import { courseOfferings, terms, courses } from '../../db/schema/academic';
import { eq, and, isNotNull } from 'drizzle-orm';
import { sendEmail } from '../email';

export interface NotificationData {
  recipientId: string;
  title: string;
  body: string;
  channel: 'in_app' | 'email' | 'sms' | 'push';
  metadata?: Record<string, any>;
}

export class NotificationService {
  /**
   * Get user's email by ID
   */
  private async getUserEmail(userId: string): Promise<string | null> {
    const user = await db.query.users.findFirst({
      where: eq(users.id, userId),
    });
    return user?.ubcEmail || null;
  }

  /**
   * Get user's roles by ID
   */
  private async getUserRoles(userId: string): Promise<string[]> {
    const userRoles = await db
      .select({ role: roles.role })
      .from(roles)
      .where(eq(roles.userId, userId));
    
    return userRoles.map(ur => ur.role);
  }

  /**
   * Create a notification for a specific user
   */
  public async createNotification(data: NotificationData): Promise<void> {
    // Create in-app notification
    await db.insert(notifications).values({
      recipientId: data.recipientId,
      title: data.title,
      body: data.body,
      channel: data.channel,
      isRead: false,
    });

    // Send email notification if channel includes email
    if (data.channel === 'email' || data.channel === 'in_app') {
      const userEmail = await this.getUserEmail(data.recipientId);
      if (userEmail) {
        await this.sendEmailNotification(userEmail, data.title, data.body);
      }
    }
  }

  /**
   * Send email notification
   */
  private async sendEmailNotification(to: string, subject: string, body: string): Promise<void> {
    try {
      const htmlBody = `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #1f2937;">UBC TA Allocation System</h2>
          <div style="background-color: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
            <h3 style="color: #374151; margin-top: 0;">${subject}</h3>
            <p style="color: #6b7280; line-height: 1.6;">${body}</p>
          </div>
          <p style="color: #9ca3af; font-size: 14px;">
            This is an automated notification from the UBC TA Allocation System.
          </p>
        </div>
      `;

      await sendEmail({
        to,
        subject: `UBC TA Allocation: ${subject}`,
        html: htmlBody,
      });
    } catch (error) {
      console.error('Failed to send email notification:', error);
      // Don't throw error - email failure shouldn't break the notification system
    }
  }

  /**
   * Get all users with a specific role
   */
  private async getUsersByRole(role: string): Promise<string[]> {
    const userRoles = await db
      .select({ userId: roles.userId })
      .from(roles)
      .where(eq(roles.role, role));
    
    return userRoles.map(ur => ur.userId);
  }

  /**
   * Create notifications for all users with a specific role
   */
  private async createNotificationForRole(role: string, data: Omit<NotificationData, 'recipientId'>): Promise<void> {
    const userIds = await this.getUsersByRole(role);
    
    const notificationPromises = userIds.map(userId =>
      this.createNotification({
        ...data,
        recipientId: userId,
      })
    );
    
    await Promise.all(notificationPromises);
  }

  /**
   * TA ASSIGNMENT NOTIFICATION - When TA Scheduler assigns a TA to a course
   * ONLY NOTIFY THE TA - Instructors don't need assignment notifications
   */
  async notifyTAAssignment(
    taUserId: string,
    courseCode: string,
    courseNumber: string,
    assignedHours: number,
    offeringSection: string
  ): Promise<void> {
    const courseName = `${courseCode} ${courseNumber}`;
    
    // Only notify the TA about their assignment
    await this.createNotification({
      recipientId: taUserId,
      title: 'TA Assignment Confirmed',
      body: `You have been assigned as a TA for ${courseName} (Section ${offeringSection}) with ${assignedHours} hours. Please review your assignment details and confirm your availability.`,
      channel: 'email',
      metadata: {
        type: 'ta_assignment',
        courseName,
        section: offeringSection,
        hours: assignedHours,
      },
    });
  }

  /**
   * ALLOCATION CHANGE NOTIFICATION - When TA allocation is modified
   * ONLY NOTIFY THE TA - Instructors don't need allocation change notifications
   */
  async notifyAllocationChange(
    taUserId: string,
    courseCode: string,
    courseNumber: string,
    oldHours: number,
    newHours: number,
    offeringSection: string,
    changeType: 'hours_updated' | 'status_changed' | 'removed'
  ): Promise<void> {
    const courseName = `${courseCode} ${courseNumber}`;
    
    let taTitle: string;
    let taBody: string;

    switch (changeType) {
      case 'hours_updated':
        taTitle = 'TA Assignment Updated';
        taBody = `Your assignment for ${courseName} (Section ${offeringSection}) has been updated. Hours changed from ${oldHours} to ${newHours}. Please review the changes.`;
        break;
      
      case 'status_changed':
        taTitle = 'TA Assignment Status Changed';
        taBody = `Your assignment status for ${courseName} (Section ${offeringSection}) has been changed. Please check your dashboard for details.`;
        break;
      
      case 'removed':
        taTitle = 'TA Assignment Removed';
        taBody = `Your assignment for ${courseName} (Section ${offeringSection}) has been removed. Please contact the TA Scheduler if you have any questions.`;
        break;
    }

    // Only notify the TA about allocation changes
    await this.createNotification({
      recipientId: taUserId,
      title: taTitle,
      body: taBody,
      channel: 'email',
      metadata: {
        type: 'allocation_change',
        changeType,
        courseName,
        section: offeringSection,
        oldHours,
        newHours,
      },
    });
  }

  /**
   * DEADLINE REMINDER NOTIFICATION - For course offering deadlines
   */
  async notifyDeadlineReminder(
    instructorUserId: string,
    courseCode: string,
    courseNumber: string,
    offeringSection: string,
    deadlineDate: Date,
    daysUntilDeadline: number
  ): Promise<void> {
    const courseName = `${courseCode} ${courseNumber}`;
    
    let title: string;
    let body: string;

    if (daysUntilDeadline <= 1) {
      title = 'URGENT: TA Request Deadline Tomorrow';
      body = `The deadline for TA requests for ${courseName} (Section ${offeringSection}) is tomorrow (${deadlineDate.toLocaleDateString()}). Please ensure all requests are submitted.`;
    } else if (daysUntilDeadline <= 3) {
      title = 'TA Request Deadline Approaching';
      body = `The deadline for TA requests for ${courseName} (Section ${offeringSection}) is in ${daysUntilDeadline} days (${deadlineDate.toLocaleDateString()}). Please review and submit any pending requests.`;
    } else {
      title = 'TA Request Deadline Reminder';
      body = `The deadline for TA requests for ${courseName} (Section ${offeringSection}) is in ${daysUntilDeadline} days (${deadlineDate.toLocaleDateString()}).`;
    }

    await this.createNotification({
      recipientId: instructorUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'deadline_reminder',
        courseName,
        section: offeringSection,
        deadlineDate: deadlineDate.toISOString(),
        daysUntilDeadline,
      },
    });
  }

  /**
   * TERM DEADLINE NOTIFICATION - For upcoming terms
   */
  async notifyTermDeadline(
    instructorUserId: string,
    termCode: string,
    termName: string,
    startDate: Date,
    daysUntilTerm: number
  ): Promise<void> {
    let title: string;
    let body: string;

    if (daysUntilTerm <= 7) {
      title = `URGENT: ${termCode} Term Starting Soon`;
      body = `The ${termName} (${termCode}) term starts in ${daysUntilTerm} days (${startDate.toLocaleDateString()}). Please ensure all TA requests are finalized.`;
    } else {
      title = `${termCode} Term Preparation Reminder`;
      body = `The ${termName} (${termCode}) term starts in ${daysUntilTerm} days (${startDate.toLocaleDateString()}). Please prepare your TA requests.`;
    }

    await this.createNotification({
      recipientId: instructorUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'term_deadline',
        termCode,
        termName,
        startDate: startDate.toISOString(),
        daysUntilTerm,
      },
    });
  }

  /**
   * TA REQUEST STATUS CHANGE NOTIFICATION
   */
  async notifyRequestStatusChange(
    instructorUserId: string,
    courseCode: string,
    courseNumber: string,
    offeringSection: string,
    oldStatus: string,
    newStatus: string
  ): Promise<void> {
    const courseName = `${courseCode} ${courseNumber}`;
    
    let title: string;
    let body: string;

    switch (newStatus) {
      case 'submitted':
        title = 'TA Request Submitted';
        body = `Your TA request for ${courseName} (Section ${offeringSection}) has been submitted and is now under review.`;
        break;
      case 'partially_filled':
        title = 'TA Request Partially Filled';
        body = `Your TA request for ${courseName} (Section ${offeringSection}) has been partially filled. Some positions are still available.`;
        break;
      case 'filled':
        title = 'TA Request Fully Filled';
        body = `Your TA request for ${courseName} (Section ${offeringSection}) has been completely filled. All positions have been assigned.`;
        break;
      case 'cancelled':
        title = 'TA Request Cancelled';
        body = `Your TA request for ${courseName} (Section ${offeringSection}) has been cancelled.`;
        break;
      default:
        title = 'TA Request Status Updated';
        body = `Your TA request for ${courseName} (Section ${offeringSection}) status has been updated from ${oldStatus} to ${newStatus}.`;
    }

    await this.createNotification({
      recipientId: instructorUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'request_status_change',
        courseName,
        section: offeringSection,
        oldStatus,
        newStatus,
      },
    });
  }

  /**
   * TA-SPECIFIC NOTIFICATIONS
   */

  /**
   * TA APPLICATION STATUS UPDATE - When TA application status changes
   */
  async notifyTAApplicationStatus(
    taUserId: string,
    status: 'submitted' | 'under_review' | 'approved' | 'rejected' | 'offered',
    courseCode?: string,
    courseNumber?: string
  ): Promise<void> {
    let title: string;
    let body: string;

    switch (status) {
      case 'submitted':
        title = 'TA Application Submitted';
        body = 'Your TA application has been submitted successfully and is now under review.';
        break;
      case 'under_review':
        title = 'TA Application Under Review';
        body = 'Your TA application is currently being reviewed by the TA Scheduler.';
        break;
      case 'approved':
        title = 'TA Application Approved';
        body = 'Congratulations! Your TA application has been approved. You will be notified when assignments become available.';
        break;
      case 'rejected':
        title = 'TA Application Update';
        body = 'Your TA application status has been updated. Please check your dashboard for details.';
        break;
      case 'offered':
        const courseName = courseCode && courseNumber ? `${courseCode} ${courseNumber}` : 'a course';
        title = 'TA Position Offered';
        body = `You have been offered a TA position for ${courseName}. Please review the details and respond within the specified timeframe.`;
        break;
    }

    await this.createNotification({
      recipientId: taUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'ta_application_status',
        status,
        courseCode,
        courseNumber,
      },
    });
  }

  /**
   * TA SCHEDULE UPDATE - When TA schedule is modified
   */
  async notifyTAScheduleUpdate(
    taUserId: string,
    courseCode: string,
    courseNumber: string,
    offeringSection: string,
    updateType: 'schedule_changed' | 'office_hours_updated' | 'tutorial_time_changed'
  ): Promise<void> {
    const courseName = `${courseCode} ${courseNumber}`;
    
    let title: string;
    let body: string;

    switch (updateType) {
      case 'schedule_changed':
        title = 'TA Schedule Updated';
        body = `Your schedule for ${courseName} (Section ${offeringSection}) has been updated. Please check your dashboard for the new schedule.`;
        break;
      case 'office_hours_updated':
        title = 'Office Hours Updated';
        body = `Your office hours for ${courseName} (Section ${offeringSection}) have been updated. Please review the new schedule.`;
        break;
      case 'tutorial_time_changed':
        title = 'Tutorial Time Changed';
        body = `The tutorial time for ${courseName} (Section ${offeringSection}) has been changed. Please check your updated schedule.`;
        break;
    }

    await this.createNotification({
      recipientId: taUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'ta_schedule_update',
        updateType,
        courseName,
        section: offeringSection,
      },
    });
  }

  /**
   * TA PAYMENT UPDATE - When payment information is updated
   */
  async notifyTAPaymentUpdate(
    taUserId: string,
    updateType: 'payment_processed' | 'payment_schedule_updated' | 'tax_form_required'
  ): Promise<void> {
    let title: string;
    let body: string;

    switch (updateType) {
      case 'payment_processed':
        title = 'Payment Processed';
        body = 'Your TA payment has been processed. Please check your payment details in your dashboard.';
        break;
      case 'payment_schedule_updated':
        title = 'Payment Schedule Updated';
        body = 'Your payment schedule has been updated. Please review the new payment dates and amounts.';
        break;
      case 'tax_form_required':
        title = 'Tax Form Required';
        body = 'Please complete your tax forms in your dashboard. This is required for payment processing.';
        break;
    }

    await this.createNotification({
      recipientId: taUserId,
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'ta_payment_update',
        updateType,
      },
    });
  }

  /**
   * SYSTEM NOTIFICATION - For general system announcements
   */
  async notifySystemAnnouncement(
    role: string,
    title: string,
    body: string,
    metadata?: Record<string, any>
  ): Promise<void> {
    await this.createNotificationForRole(role, {
      title,
      body,
      channel: 'email',
      metadata: {
        type: 'system_announcement',
        ...metadata,
      },
    });
  }

  /**
   * Get notifications for a specific user with role-based filtering
   */
  async getUserNotifications(userId: string): Promise<any[]> {
    const userRoles = await this.getUserRoles(userId);
    
    // Get all notifications for the user
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(notifications.createdAt);

    // Filter notifications based on user role and notification type
    const filteredNotifications = userNotifications.filter(notification => {
      // If notification has role-specific metadata, check if user has that role
      if (notification.metadata?.requiredRole) {
        return userRoles.includes(notification.metadata.requiredRole);
      }
      
      // Filter based on notification type and user role
      const notificationType = notification.metadata?.type;
      
      // TA-specific notifications should only show to users with 'ta' role
      if (notificationType && ['ta_assignment', 'allocation_change', 'ta_application_status', 'ta_schedule_update', 'ta_payment_update'].includes(notificationType)) {
        return userRoles.includes('ta');
      }
      
      // Instructor-specific notifications should only show to users with 'instructor' role
      if (notificationType && ['deadline_reminder', 'term_deadline', 'request_status_change'].includes(notificationType)) {
        return userRoles.includes('instructor');
      }
      
      // System announcements can show to all users
      if (notificationType === 'system_announcement') {
        return true;
      }
      
      // If no specific type or role requirement, show to all users (fallback)
      return true;
    });

    return filteredNotifications;
  }

  /**
   * Mark notification as read
   */
  async markNotificationAsRead(userId: string, notificationId?: string): Promise<void> {
    if (notificationId) {
      // Mark specific notification as read
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.recipientId, userId)
          )
        );
    } else {
      // Mark all notifications as read for the user
      await db
        .update(notifications)
        .set({ isRead: true })
        .where(eq(notifications.recipientId, userId));
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService(); 