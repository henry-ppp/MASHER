import { notificationService } from './notificationService';

export class NotificationScheduler {
  private intervals: Map<string, NodeJS.Timeout> = new Map();

  /**
   * Start daily notification checks (runs every 24 hours)
   */
  startDailyChecks(): void {
    const intervalId = setInterval(async () => {
      console.log('🕐 Running daily notification checks...');
      try {
        await notificationService.runAllNotificationChecks();
        console.log('✅ Daily notification checks completed');
      } catch (error) {
        console.error('❌ Error in daily notification checks:', error);
      }
    }, 24 * 60 * 60 * 1000); // 24 hours

    this.intervals.set('daily', intervalId);
    console.log('📅 Daily notification scheduler started');
  }

  /**
   * Start hourly notification checks (runs every hour)
   */
  startHourlyChecks(): void {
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
    }, 60 * 60 * 1000); // 1 hour

    this.intervals.set('hourly', intervalId);
    console.log('📅 Hourly notification scheduler started');
  }

  /**
   * Start weekly notification checks (runs every 7 days)
   */
  startWeeklyChecks(): void {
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
    console.log('📅 Weekly notification scheduler started');
  }

  /**
   * Start all schedulers
   */
  startAll(): void {
    this.startDailyChecks();
    this.startHourlyChecks();
    this.startWeeklyChecks();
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
    this.intervals.forEach((_, type) => {
      status[type] = true;
    });
    return status;
  }
}

// Export singleton instance
export const notificationScheduler = new NotificationScheduler(); 