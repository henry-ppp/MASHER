import { db } from '../../db';
import { notifications, users, roles } from '../../db/schema';
import { termReminderHistory } from '../../db/schema/notifications';
import { taRequests, taAllocations } from '../../db/schema/taFlow';
import { courseOfferings, terms, courses } from '../../db/schema/academic';
import { eq, and, isNotNull, desc, lt, gte, lte } from 'drizzle-orm';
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
    
    return userRoles.map(ur => ur.role as string);
  }

  /**
   * Create a notification for a specific user
   */
  public async createNotification(data: NotificationData): Promise<void> {
    console.log('📝 Creating notification:', {
      recipientId: data.recipientId,
      title: data.title,
      channel: data.channel
    });
    
    try {
      // Create in-app notification
      const [newNotification] = await db.insert(notifications).values({
        recipientId: data.recipientId,
        title: data.title,
        body: data.body,
        channel: data.channel,
        isRead: false,
      }).returning();
      
      console.log('✅ Notification created in database:', newNotification.id);

      // Send email notification if channel includes email
      if (data.channel === 'email' || data.channel === 'in_app') {
        const userEmail = await this.getUserEmail(data.recipientId);
        if (userEmail) {
          await this.sendEmailNotification(userEmail, data.title, data.body);
          console.log('📧 Email notification sent to:', userEmail);
        } else {
          console.warn('⚠️ No email found for user:', data.recipientId);
        }
      }
    } catch (error) {
      console.error('❌ Error creating notification:', error);
      throw error;
    }
  }

  /**
   * Create a dual notification (both in-app and email)
   */
  public async createDualNotification(data: Omit<NotificationData, 'channel'>): Promise<void> {
    // Create in-app notification
    await db.insert(notifications).values({
      recipientId: data.recipientId,
      title: data.title,
      body: data.body,
      channel: 'in_app',
      isRead: false,
    });

    // Send email notification
    const userEmail = await this.getUserEmail(data.recipientId);
    if (userEmail) {
      await this.sendEmailNotification(userEmail, data.title, data.body);
    }
  }

  /**
   * Send email notification
   */
  public async sendEmailNotification(to: string, subject: string, body: string): Promise<void> {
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
      .where(eq(roles.role, role as any));
    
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
    console.log('🎯 Creating TA assignment notification:', {
      taUserId,
      courseCode,
      courseNumber,
      assignedHours,
      offeringSection
    });
    
    const courseName = `${courseCode} ${courseNumber}`;
    
    try {
      // Send both in-app and email notifications to the TA
      await this.createDualNotification({
        recipientId: taUserId,
        title: 'TA Assignment Confirmed',
        body: `You have been assigned as a TA for ${courseName} (Section ${offeringSection}) with ${assignedHours} hours. Please review your assignment details and confirm your availability.`,
        metadata: {
          type: 'ta_assignment',
          courseName,
          section: offeringSection,
          hours: assignedHours,
        },
      });
      
      console.log('✅ TA assignment notification created successfully for user:', taUserId);
    } catch (error) {
      console.error('❌ Failed to create TA assignment notification:', error);
      throw error;
    }
  }

  /**
   * TA REMOVAL NOTIFICATION - When TA Scheduler removes a TA from a course
   * ONLY NOTIFY THE TA - Instructors don't need removal notifications
   */
  async notifyTARemoval(
    taUserId: string,
    courseCode: string,
    courseNumber: string,
    offeringSection: string
  ): Promise<void> {
    console.log('🎯 Creating TA removal notification:', {
      taUserId,
      courseCode,
      courseNumber,
      offeringSection
    });
    
    const courseName = `${courseCode} ${courseNumber}`;
    
    try {
      // Send both in-app and email notifications to the TA
      await this.createDualNotification({
        recipientId: taUserId,
        title: 'TA Assignment Removed',
        body: `Your TA assignment for ${courseName} (Section ${offeringSection}) has been removed. If you have any questions, please contact the TA Scheduler.`,
        metadata: {
          type: 'ta_removal',
          courseName,
          section: offeringSection,
        },
      });
      
      console.log('✅ TA removal notification created successfully for user:', taUserId);
    } catch (error) {
      console.error('❌ Failed to create TA removal notification:', error);
      throw error;
    }
  }

  /**
   * ALLOCATION CHANGE NOTIFICATION - When TA allocation is modified
   * SEND BOTH IN-APP AND EMAIL NOTIFICATIONS TO THE TA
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

    // Send both in-app and email notifications to the TA
    await this.createDualNotification({
      recipientId: taUserId,
      title: taTitle,
      body: taBody,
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
  ): Promise<any> {
    let title: string;
    let body: string;

    // Use the actual days until term for the message (this comes from the logic above)
    const actualDaysUntilTerm = daysUntilTerm;

    // Determine the reminder type based on the days until term
    let reminderType = '';
    if (daysUntilTerm === 30) {
      reminderType = '30-day';
    } else if (daysUntilTerm >= 15 && daysUntilTerm <= 29) {
      reminderType = '30-day (catch-up)';
    } else if (daysUntilTerm === 14) {
      reminderType = '14-day';
    } else if (daysUntilTerm >= 8 && daysUntilTerm <= 13) {
      reminderType = '14-day (catch-up)';
    } else if (daysUntilTerm === 7) {
      reminderType = '7-day';
    } else if (daysUntilTerm >= 3 && daysUntilTerm <= 5) {
      reminderType = '7-day (catch-up)';
    } else if (daysUntilTerm === 2) {
      reminderType = '2-day';
    } else if (daysUntilTerm === 1) {
      reminderType = '1-day';
    }

    if (daysUntilTerm <= 1) {
      title = `URGENT: ${termCode} Term Starting Tomorrow`;
      body = `The ${termName} (${termCode}) term starts tomorrow (${startDate.toLocaleDateString()}). Please ensure all TA requests are finalized.`;
    } else if (daysUntilTerm <= 2) {
      title = `URGENT: ${termCode} Term Starting Soon`;
      body = `The ${termName} (${termCode}) term starts in ${actualDaysUntilTerm} days (${startDate.toLocaleDateString()}). Please ensure all TA requests are finalized.`;
    } else if (daysUntilTerm <= 7) {
      title = `${termCode} Term Starting This Week`;
      body = `The ${termName} (${termCode}) term starts in ${actualDaysUntilTerm} days (${startDate.toLocaleDateString()}). Please prepare your TA requests.`;
    } else if (daysUntilTerm <= 14) {
      title = `${termCode} Term Starting Soon`;
      body = `The ${termName} (${termCode}) term starts in ${actualDaysUntilTerm} days (${startDate.toLocaleDateString()}). Please prepare your TA requests.`;
    } else {
      title = `${termCode} Term Preparation Reminder`;
      body = `The ${termName} (${termCode}) term starts in ${actualDaysUntilTerm} days (${startDate.toLocaleDateString()}). Please prepare your TA requests.`;
    }

    // Create the notification and return it
    const [newNotification] = await db.insert(notifications).values({
      recipientId: instructorUserId,
      title,
      body,
      channel: 'in_app',
      isRead: false,
    }).returning();

    // Send email notification
    const userEmail = await this.getUserEmail(instructorUserId);
    if (userEmail) {
      await this.sendEmailNotification(userEmail, title, body);
    }

    return newNotification;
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

    await this.createDualNotification({
      recipientId: taUserId,
      title,
      body,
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

    await this.createDualNotification({
      recipientId: taUserId,
      title,
      body,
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

    await this.createDualNotification({
      recipientId: taUserId,
      title,
      body,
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
    console.log(`User ID: ${userId}`);
    
    // Get all notifications for the user
    const userNotifications = await db
      .select()
      .from(notifications)
      .where(eq(notifications.recipientId, userId))
      .orderBy(desc(notifications.createdAt));

    // For now, return all notifications for the user since we don't have metadata
    // In the future, we can add a metadata column to the notifications table
    return userNotifications;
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

  /**
   * Delete notification and clear related term reminder history
   * This allows the system to send fresh reminders when notifications are deleted
   */
  async deleteNotification(userId: string, notificationId: string): Promise<void> {
    console.log(`🗑️ Deleting notification ${notificationId} for user ${userId}`);
    
    try {
      // First, get the notification to check if it's a term reminder
      const notification = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.recipientId, userId)
          )
        )
        .limit(1);

      if (notification.length === 0) {
        console.log('⚠️ Notification not found or not owned by user');
        return;
      }

      const notificationData = notification[0];
      console.log('📋 Notification to delete:', {
        id: notificationData.id,
        title: notificationData.title,
        body: notificationData.body
      });

      // Check if this is a term reminder notification by looking at the title
      const isTermReminder = notificationData.title.includes('Term') && 
                            (notificationData.title.includes('Reminder') || 
                             notificationData.title.includes('Starting'));

      if (isTermReminder) {
        console.log('📅 This is a term reminder notification, clearing related history...');
        
        try {
          // Extract term code from the notification body
          const termCodeMatch = notificationData.body.match(/\(([^)]+)\)/);
          if (termCodeMatch) {
            const termCode = termCodeMatch[1];
            console.log(`🔍 Found term code: ${termCode}`);
            
            // Clear term reminder history for this user and term
            await db
              .delete(termReminderHistory)
              .where(
                and(
                  eq(termReminderHistory.userId, userId),
                  eq(termReminderHistory.termCode, termCode)
                )
              );
            
            console.log(`✅ Cleared term reminder history for user ${userId} and term ${termCode}`);
          }
        } catch (historyError) {
          console.error('❌ Error clearing term reminder history:', historyError);
          console.log('🔄 Continuing with notification deletion...');
          // Don't fail the entire deletion if history clearing fails
        }
      }

      // Delete the notification
      await db
        .delete(notifications)
        .where(
          and(
            eq(notifications.id, notificationId),
            eq(notifications.recipientId, userId)
          )
        );

      console.log(`✅ Successfully deleted notification ${notificationId}`);
      
    } catch (error) {
      console.error('❌ Error deleting notification:', error);
      throw error;
    }
  }

  /**
   * Create term deadline notifications for instructors with enhanced logic
   * This method checks upcoming terms and sends reminders to instructors
   * - Sends reminders at 30, 14, 7, 2, 1 days before term starts
   * - Tracks notification history to prevent duplicates
   * - Handles cases where users should receive the last scheduled reminder if they log in between scheduled days
   */
  async createTermDeadlineNotifications(): Promise<void> {
    console.log('📅 Creating enhanced term deadline notifications...');
    
    try {
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      // Get all terms that start within the next 30 days
      const upcomingTerms = await db
        .select()
        .from(terms)
        .where(
          and(
            // Term starts within next 30 days
              gte(terms.startDate, now),
              lte(terms.startDate, thirtyDaysFromNow)
          )
        );

      console.log(`📅 Found ${upcomingTerms.length} upcoming terms`);

      // Get ALL instructors (not just those assigned to courses)
      const allInstructorIds = await this.getUsersByRole('instructor');
      console.log(`👨‍🏫 Found ${allInstructorIds.length} total instructors in the system`);

      for (const term of upcomingTerms) {
        const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        console.log(`📅 Processing term ${term.code}: ${daysUntilStart} days until start`);

        // Define the reminder schedule
        const reminderSchedule = [30, 14, 7, 2, 1];
        
          for (const instructorId of allInstructorIds) {
          // Check if we should send a reminder to this instructor for this term
          const shouldSendReminder = await this.shouldSendTermReminder(instructorId, term.id, daysUntilStart, reminderSchedule);
          
          if (shouldSendReminder.shouldSend) {
            const reminderType = shouldSendReminder.reminderType;
            const actualDaysUntilTerm = shouldSendReminder.actualDaysUntilTerm;
            
            console.log(`🔔 Sending ${reminderType} reminder to instructor ${instructorId} for term ${term.code} (${actualDaysUntilTerm} days away)`);
            
            // Send the notification
            const notification = await this.notifyTermDeadline(
              instructorId,
              term.code,
              term.name,
              term.startDate,
              actualDaysUntilTerm
            );
            
            // Record the notification in history
            if (notification) {
              try {
                await db.insert(termReminderHistory).values({
                  userId: instructorId,
                  termId: term.id,
                  termCode: term.code,
                  daysUntilTerm: actualDaysUntilTerm,
                  reminderType: reminderType,
                  notificationId: notification.id,
                });
                console.log(`✅ Recorded reminder history for user ${instructorId} and term ${term.code}`);
              } catch (historyError) {
                console.error('❌ Error recording reminder history:', historyError);
                console.log('🔄 Continuing without history recording...');
              }
            }
          }
        }
      }

      console.log('✅ Enhanced term deadline notifications completed');
    } catch (error) {
      console.error('❌ Error creating enhanced term deadline notifications:', error);
      throw error;
    }
  }

  /**
   * Check if a reminder should be sent to a user for a specific term
   * Returns the appropriate reminder type and days until term
   * 
   * Logic:
   * - Day 30: Send 30-day reminder as usual
   * - Days 29-15: Send 30-day reminder (if not sent) with actual days remaining
   * - Days 13-8: Send 14-day reminder (if not sent) with actual days remaining  
   * - Days 5-3: Send 7-day reminder (if not sent) with actual days remaining
   * - Days 2-1: Send 2-day and 1-day reminders as usual
   */
  private async shouldSendTermReminder(
    userId: string, 
    termId: string, 
    daysUntilStart: number, 
    reminderSchedule: number[]
  ): Promise<{ shouldSend: boolean; reminderType: string; actualDaysUntilTerm: number }> {
    console.log(`🔍 Checking term reminder for user ${userId}, term ${termId}, days until start: ${daysUntilStart}`);
    
    // FIXED: Check for existing notifications to prevent duplicates
    try {
      // Check if user already has a notification for this term
      const existingNotifications = await db
        .select()
        .from(notifications)
        .where(
          and(
            eq(notifications.recipientId, userId),
            eq(notifications.title, `2025-26-W1 Term Preparation Reminder`)
          )
        );

      console.log(`📋 Found ${existingNotifications.length} existing notifications for this user/term`);

      // If user already has a notification for this term, don't send another one
      if (existingNotifications.length > 0) {
        console.log(`⚠️ User ${userId} already has a notification for term ${termId}, skipping...`);
        return { shouldSend: false, reminderType: '', actualDaysUntilTerm: 0 };
      }

      // Try to get the last reminder sent to this user for this term from history
      try {
        const lastReminder = await db
          .select()
          .from(termReminderHistory)
          .where(
            and(
              eq(termReminderHistory.userId, userId),
              eq(termReminderHistory.termId, termId)
            )
          )
          .orderBy(desc(termReminderHistory.sentAt))
          .limit(1);

        console.log(`📋 Found ${lastReminder.length} previous reminders in history for this user/term`);

        // If no previous reminder, determine which reminder to send based on current days
        if (lastReminder.length === 0) {
          // Day 30: Send 30-day reminder
          if (daysUntilStart === 30) {
            return {
              shouldSend: true,
              reminderType: '30_day',
              actualDaysUntilTerm: 30
            };
          }
          
          // Days 29-15: Send 30-day reminder with actual days remaining
          if (daysUntilStart >= 15 && daysUntilStart <= 29) {
            return {
              shouldSend: true,
              reminderType: '30_day',
              actualDaysUntilTerm: daysUntilStart // Show actual days remaining
            };
          }
          
          // Day 14: Send 14-day reminder
          if (daysUntilStart === 14) {
            return {
              shouldSend: true,
              reminderType: '14_day',
              actualDaysUntilTerm: 14
            };
          }
          
          // Days 13-8: Send 14-day reminder with actual days remaining
          if (daysUntilStart >= 8 && daysUntilStart <= 13) {
            return {
              shouldSend: true,
              reminderType: '14_day',
              actualDaysUntilTerm: daysUntilStart // Show actual days remaining
            };
          }
          
          // Day 7: Send 7-day reminder
          if (daysUntilStart === 7) {
            return {
              shouldSend: true,
              reminderType: '7_day',
              actualDaysUntilTerm: 7
            };
          }
          
          // Days 5-3: Send 7-day reminder with actual days remaining
          if (daysUntilStart >= 3 && daysUntilStart <= 5) {
            return {
              shouldSend: true,
              reminderType: '7_day',
              actualDaysUntilTerm: daysUntilStart // Show actual days remaining
            };
          }
          
          // Day 2: Send 2-day reminder
          if (daysUntilStart === 2) {
            return {
              shouldSend: true,
              reminderType: '2_day',
              actualDaysUntilTerm: 2
            };
          }
          
          // Day 1: Send 1-day reminder
          if (daysUntilStart === 1) {
            return {
              shouldSend: true,
              reminderType: '1_day',
              actualDaysUntilTerm: 1
            };
          }
          
          return { shouldSend: false, reminderType: '', actualDaysUntilTerm: 0 };
        }

        const lastReminderRecord = lastReminder[0];
        const lastReminderDays = lastReminderRecord.daysUntilTerm;
        const lastReminderType = lastReminderRecord.reminderType;

        // Check if we should send a catch-up reminder
        for (const scheduledDay of reminderSchedule) {
          if (daysUntilStart <= scheduledDay && lastReminderDays > scheduledDay) {
            return {
              shouldSend: true,
              reminderType: `${scheduledDay}_day`,
              actualDaysUntilTerm: daysUntilStart // Show actual days remaining
            };
          }
        }

        return { shouldSend: false, reminderType: '', actualDaysUntilTerm: 0 };

      } catch (historyError) {
        console.error('❌ Error checking term reminder history:', historyError);
        console.log('🔄 Falling back to simple logic without history...');
        
        // FALLBACK: Simple logic without history table
        // Day 30: Send 30-day reminder
        if (daysUntilStart === 30) {
          return {
            shouldSend: true,
            reminderType: '30_day',
            actualDaysUntilTerm: 30
          };
        }
        
        // Days 29-15: Send 30-day reminder with actual days remaining
        if (daysUntilStart >= 15 && daysUntilStart <= 29) {
          return {
            shouldSend: true,
            reminderType: '30_day',
            actualDaysUntilTerm: daysUntilStart // Show actual days remaining
          };
        }
        
        // Day 14: Send 14-day reminder
        if (daysUntilStart === 14) {
          return {
            shouldSend: true,
            reminderType: '14_day',
            actualDaysUntilTerm: 14
          };
        }
        
        // Days 13-8: Send 14-day reminder with actual days remaining
        if (daysUntilStart >= 8 && daysUntilStart <= 13) {
          return {
            shouldSend: true,
            reminderType: '14_day',
            actualDaysUntilTerm: daysUntilStart // Show actual days remaining
          };
        }
        
        // Day 7: Send 7-day reminder
        if (daysUntilStart === 7) {
          return {
            shouldSend: true,
            reminderType: '7_day',
            actualDaysUntilTerm: 7
          };
        }
        
        // Days 5-3: Send 7-day reminder with actual days remaining
        if (daysUntilStart >= 3 && daysUntilStart <= 5) {
          return {
            shouldSend: true,
            reminderType: '7_day',
            actualDaysUntilTerm: daysUntilStart // Show actual days remaining
          };
        }
        
        // Day 2: Send 2-day reminder
        if (daysUntilStart === 2) {
          return {
            shouldSend: true,
            reminderType: '2_day',
            actualDaysUntilTerm: 2
          };
        }
        
        // Day 1: Send 1-day reminder
        if (daysUntilStart === 1) {
          return {
            shouldSend: true,
            reminderType: '1_day',
            actualDaysUntilTerm: 1
          };
        }
        
        return { shouldSend: false, reminderType: '', actualDaysUntilTerm: 0 };
      }

    } catch (error) {
      console.error('❌ Error checking existing notifications:', error);
      return { shouldSend: false, reminderType: '', actualDaysUntilTerm: 0 };
    }
  }

  /**
   * Notify instructor about term end
   */
  async notifyTermEndReminder(
    instructorUserId: string,
    termCode: string,
    termName: string,
    endDate: Date,
    daysUntilEnd: number
  ): Promise<void> {
    const title = `${termCode} Term Ending Soon`;
    const body = `The ${termName} (${termCode}) term ends in ${daysUntilEnd} days (${endDate.toLocaleDateString()}). Please ensure all TA evaluations and final reports are completed.`;

    await this.createDualNotification({
      recipientId: instructorUserId,
      title,
      body,
      metadata: {
        type: 'term_end_reminder',
        termCode,
        termName,
        endDate: endDate.toISOString(),
        daysUntilEnd,
      },
    });
  }

  /**
   * Run all notification checks (for daily scheduler)
   */
  async runAllNotificationChecks(): Promise<void> {
    console.log('🔄 Running all notification checks...');
    
    try {
      // Create term deadline notifications
      await this.createTermDeadlineNotifications();
      
      // Add other notification checks here as needed
      // await this.createStatusChangeNotifications();
      // await this.createAllocationNotifications();
      
      console.log('✅ All notification checks completed');
    } catch (error) {
      console.error('❌ Error in notification checks:', error);
      throw error;
    }
  }

  /**
   * Create status change notifications (placeholder for hourly scheduler)
   */
  async createStatusChangeNotifications(): Promise<void> {
    // This method can be implemented for other status change notifications
    console.log('📊 Creating status change notifications...');
  }

  /**
   * Create allocation notifications (placeholder for hourly scheduler)
   */
  async createAllocationNotifications(): Promise<void> {
    // This method can be implemented for allocation-related notifications
    console.log('📊 Creating allocation notifications...');
  }

  /**
   * Check and send term reminders for a specific user (called when user logs in)
   * This method handles the case where a user logs in and should receive the appropriate reminder
   */
  async checkAndSendTermRemindersForUser(userId: string): Promise<void> {
    console.log(`🔍 Checking term reminders for user ${userId}...`);
    
    try {
      const now = new Date();
      const thirtyDaysFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
      
      // Get all terms that start within the next 30 days
      const upcomingTerms = await db
        .select()
        .from(terms)
        .where(
          and(
            gte(terms.startDate, now),
            lte(terms.startDate, thirtyDaysFromNow)
          )
        );

      const reminderSchedule = [30, 14, 7, 2, 1];

      for (const term of upcomingTerms) {
        const daysUntilStart = Math.ceil((term.startDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        // Check if we should send a reminder to this user for this term
        const shouldSendReminder = await this.shouldSendTermReminder(userId, term.id, daysUntilStart, reminderSchedule);
        
        if (shouldSendReminder.shouldSend) {
          const reminderType = shouldSendReminder.reminderType;
          const actualDaysUntilTerm = shouldSendReminder.actualDaysUntilTerm;
          
          console.log(`🔔 Sending ${reminderType} reminder to user ${userId} for term ${term.code} (${actualDaysUntilTerm} days away)`);
          
          // Send the notification
          const notification = await this.notifyTermDeadline(
            userId,
            term.code,
            term.name,
            term.startDate,
            actualDaysUntilTerm
          );
          
          // Record the notification in history
          if (notification) {
            await db.insert(termReminderHistory).values({
              userId: userId,
              termId: term.id,
              termCode: term.code,
              daysUntilTerm: actualDaysUntilTerm,
              reminderType: reminderType,
              notificationId: notification.id,
            });
          }
        }
      }

      console.log(`✅ Term reminder check completed for user ${userId}`);
    } catch (error) {
      console.error(`❌ Error checking term reminders for user ${userId}:`, error);
      throw error;
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService(); 