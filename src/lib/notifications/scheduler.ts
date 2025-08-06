import { notificationService } from './notificationService';

export class NotificationScheduler {
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Start daily notification checks (runs every 24 hours)
   */
  startDailyChecks(): void {
    // For testing, run every 5 minutes instead of 24 hours
    const intervalId = setInterval(async () => {
      console.log('🕐 Running daily notification checks...');
      try {
        await notificationService.runAllNotificationChecks();
        console.log('✅ Daily notification checks completed');
      } catch (error) {
        console.error('❌ Error in daily notification checks:', error);
      }
    }, 5 * 60 * 1000); // 5 minutes for testing (change to 24 * 60 * 60 * 1000 for production)

    this.intervals.set('daily', intervalId);
    console.log('📅 Daily notification scheduler started (runs every 5 minutes for testing)');
  }

  /**
   * Start hourly notification checks (runs every hour)
   */
  startHourlyChecks(): void {
    // For testing, run every 2 minutes instead of 1 hour
    const intervalId = setInterval(async () => {
      console.log('🕐 Running hourly notification checks...');
      try {
        // Only run status change and allocation notifications hourly
        await notificationService.createStatusChangeNotifications();
        await notificationService.createAllocationNotifications();
        console.log('✅ Hourly notification checks completed');
      } catch (error) {
        console.error('❌ Error in hourly notification checks:', error);
      }
    }, 2 * 60 * 1000); // 2 minutes for testing (change to 60 * 60 * 1000 for production)

    this.intervals.set('hourly', intervalId);
    console.log('📅 Hourly notification scheduler started (runs every 2 minutes for testing)');
  }

  /**
   * Start daily notification checks (runs every 24 hours)
   */
  startDailyChecks(): void {
    // Run every 24 hours for production
    const intervalId = setInterval(async () => {
      console.log('🕐 Running daily term deadline notification checks...');
      try {
        await notificationService.createTermDeadlineNotifications();
        console.log('✅ Daily term deadline notification checks completed');
      } catch (error) {
        console.error('❌ Error in daily term deadline notification checks:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours

    this.intervals.set('daily', intervalId);
    console.log('📅 Daily term deadline notification scheduler started (runs every 24 hours)');
  }

  /**
   * Start weekly notification checks (runs every 7 days)
   */
  startWeeklyChecks(): void {
    // Run every 7 days for production
    const intervalId = setInterval(async () => {
      console.log('🕐 Running weekly notification checks...');
      try {
        await notificationService.createTermDeadlineNotifications();
        console.log('✅ Weekly notification checks completed');
      } catch (error) {
        console.error('❌ Error in weekly notification checks:', error);
      }
    }, 7 * 24 * 60 * 60 * 1000); // 7 days

    this.intervals.set('weekly', intervalId);
    console.log('📅 Weekly notification scheduler started (runs every 7 days)');
  }

  /**
   * Start all schedulers
   */
  startAll(): void {
    this.startDailyChecks(); // Term deadline notifications every 24 hours
    this.startHourlyChecks(); // Other notifications every hour
    this.startWeeklyChecks(); // Weekly checks every 7 days
    console.log('🚀 All notification schedulers started');
  }

  /**
   * Stop a specific scheduler
   */
  stop(type: 'daily' | 'hourly' | 'weekly'): void {
    const intervalId = this.intervals.get(type);
    if (intervalId) {
      clearInterval(intervalId);
      this.intervals.delete(type);
      console.log(`⏹️ ${type} notification scheduler stopped`);
    }
  }

  /**
   * Stop all schedulers
   */
  stopAll(): void {
    this.intervals.forEach((intervalId, type) => {
      clearInterval(intervalId);
      console.log(`⏹️ ${type} notification scheduler stopped`);
    });
    this.intervals.clear();
    console.log('⏹️ All notification schedulers stopped');
  }

  /**
   * Get status of all schedulers
   */
  getStatus(): { [key: string]: boolean } {
    const status: { [key: string]: boolean } = {};
    status.daily = this.intervals.has('daily');
    status.hourly = this.intervals.has('hourly');
    status.weekly = this.intervals.has('weekly');
    return status;
  }
}

// Export singleton instance
export const notificationScheduler = new NotificationScheduler(); 