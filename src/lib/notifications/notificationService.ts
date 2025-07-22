import { db } from '../../db';
import { notifications, users, roles } from '../../db/schema';
import { taRequests, taAllocations } from '../../db/schema/taFlow';
import { courseOfferings, terms } from '../../db/schema/academic';
import { eq, and, gte, lte, inArray, isNotNull } from 'drizzle-orm';

export interface NotificationData {
  recipientId: string;
  title: string;
  body: string;
  channel: 'in_app' | 'email' | 'sms' | 'push';
}

export class NotificationService {
  /**
   * Get all users with instructor role
   */
  private async getInstructors(): Promise<string[]> {
    const instructorRoles = await db
      .select({ userId: roles.userId })
      .from(roles)
      .where(eq(roles.role, 'instructor'));
    
    return instructorRoles.map(role => role.userId);
  }

  /**
   * Create a notification for a specific user
   */
  private async createNotification(data: NotificationData): Promise<void> {
    await db.insert(notifications).values({
      recipientId: data.recipientId,
      title: data.title,
      body: data.body,
      channel: data.channel,
      isRead: false,
    });
  }

  /**
   * Create notifications for all instructors
   */
  private async createNotificationForAllInstructors(data: Omit<NotificationData, 'recipientId'>): Promise<void> {
    const instructorIds = await this.getInstructors();
    
    const notificationPromises = instructorIds.map(instructorId =>
      this.createNotification({
        ...data,
        recipientId: instructorId,
      })
    );
    
    await Promise.all(notificationPromises);
  }

  /**
   * Create deadline reminder notifications
   */
  async createDeadlineReminders(): Promise<void> {
    const now = new Date();
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    // Check for TA request deadlines (course offering end dates)
    const upcomingDeadlines = await db
      .select({
        offeringId: courseOfferings.id,
        endDate: courseOfferings.endDate,
      })
      .from(courseOfferings)
      .where(
        and(
          isNotNull(courseOfferings.endDate),
          gte(courseOfferings.endDate, now.toISOString().split('T')[0]),
          lte(courseOfferings.endDate, oneWeekFromNow.toISOString().split('T')[0]),
          eq(courseOfferings.isDeleted, false)
        )
      );

    for (const deadline of upcomingDeadlines) {
      if (!deadline.endDate) continue;
      
      const deadlineDate = new Date(deadline.endDate);
      const daysUntilDeadline = Math.ceil(
        (deadlineDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
      );

      let title: string;
      let body: string;

      if (daysUntilDeadline <= 1) {
        title = 'URGENT: TA Request Deadline Tomorrow';
        body = `The deadline for TA requests for your course offering is tomorrow. Please ensure all requests are submitted.`;
      } else if (daysUntilDeadline <= 3) {
        title = 'TA Request Deadline Approaching';
        body = `The deadline for TA requests for your course offering is in ${daysUntilDeadline} days. Please review and submit any pending requests.`;
      } else {
        title = 'TA Request Deadline Reminder';
        body = `The deadline for TA requests for your course offering is in ${daysUntilDeadline} days.`;
      }

      await this.createNotificationForAllInstructors({
        title,
        body,
        channel: 'in_app',
      });
    }
  }

  /**
   * Create allocation notifications when TA is assigned
   */
  async createAllocationNotifications(): Promise<void> {
    // Get recent allocations (last 24 hours)
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const recentAllocations = await db
      .select({
        allocationId: taAllocations.id,
        requestId: taAllocations.requestId,
        assignedHours: taAllocations.assignedHours,
        status: taAllocations.status,
        assignedAt: taAllocations.assignedAt,
      })
      .from(taAllocations)
      .where(
        and(
          gte(taAllocations.assignedAt, yesterday),
          eq(taAllocations.status, 'accepted')
        )
      );

    for (const allocation of recentAllocations) {
      // Get the instructor for this allocation
      const request = await db
        .select({
          requestedBy: taRequests.requestedBy,
        })
        .from(taRequests)
        .where(eq(taRequests.id, allocation.requestId!))
        .limit(1);

      if (request.length > 0 && request[0].requestedBy) {
        await this.createNotification({
          recipientId: request[0].requestedBy,
          title: 'TA Assignment Confirmed',
          body: `A TA has been successfully assigned to your course with ${allocation.assignedHours} hours. The assignment has been confirmed.`,
          channel: 'in_app',
        });
      }
    }
  }

  /**
   * Create status change notifications
   */
  async createStatusChangeNotifications(): Promise<void> {
    // Get recent status changes in TA requests
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const recentStatusChanges = await db
      .select({
        requestId: taRequests.id,
        requestedBy: taRequests.requestedBy,
        status: taRequests.status,
        updatedAt: taRequests.updatedAt,
      })
      .from(taRequests)
      .where(
        and(
          gte(taRequests.updatedAt, yesterday),
          eq(taRequests.isDeleted, false)
        )
      );

    for (const change of recentStatusChanges) {
      if (!change.requestedBy) continue;

      let title: string;
      let body: string;

      switch (change.status) {
        case 'submitted':
          title = 'TA Request Submitted';
          body = 'Your TA request has been submitted and is now under review.';
          break;
        case 'partially_filled':
          title = 'TA Request Partially Filled';
          body = 'Your TA request has been partially filled. Some positions are still available.';
          break;
        case 'filled':
          title = 'TA Request Fully Filled';
          body = 'Your TA request has been completely filled. All positions have been assigned.';
          break;
        case 'cancelled':
          title = 'TA Request Cancelled';
          body = 'Your TA request has been cancelled.';
          break;
        default:
          continue;
      }

      await this.createNotification({
        recipientId: change.requestedBy,
        title,
        body,
        channel: 'in_app',
      });
    }
  }

  /**
   * Create term deadline notifications
   */
  async createTermDeadlineNotifications(): Promise<void> {
    const now = new Date();
    const oneMonthFromNow = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const oneWeekFromNow = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);

    const upcomingTerms = await db
      .select({
        termId: terms.id,
        code: terms.code,
        name: terms.name,
        startDate: terms.startDate,
        endDate: terms.endDate,
      })
      .from(terms)
      .where(
        and(
          gte(terms.startDate, now),
          lte(terms.startDate, oneMonthFromNow)
        )
      );

    for (const term of upcomingTerms) {
      const daysUntilTerm = Math.ceil(
        (term.startDate.getTime() - now.getTime()) / (24 * 60 * 60 * 1000)
      );

      let title: string;
      let body: string;

      if (daysUntilTerm <= 7) {
        title = `URGENT: ${term.code} Term Starting Soon`;
        body = `The ${term.name} (${term.code}) term starts in ${daysUntilTerm} days. Please ensure all TA requests are finalized.`;
      } else {
        title = `${term.code} Term Preparation Reminder`;
        body = `The ${term.name} (${term.code}) term starts in ${daysUntilTerm} days. Please prepare your TA requests.`;
      }

      await this.createNotificationForAllInstructors({
        title,
        body,
        channel: 'in_app',
      });
    }
  }

  /**
   * Run all notification checks
   */
  async runAllNotificationChecks(): Promise<void> {
    try {
      console.log('Starting notification checks...');
      
      await this.createDeadlineReminders();
      console.log('✓ Deadline reminders processed');
      
      await this.createAllocationNotifications();
      console.log('✓ Allocation notifications processed');
      
      await this.createStatusChangeNotifications();
      console.log('✓ Status change notifications processed');
      
      await this.createTermDeadlineNotifications();
      console.log('✓ Term deadline notifications processed');
      
      console.log('All notification checks completed successfully');
    } catch (error) {
      console.error('Error running notification checks:', error);
      throw error;
    }
  }
}

// Export singleton instance
export const notificationService = new NotificationService(); 