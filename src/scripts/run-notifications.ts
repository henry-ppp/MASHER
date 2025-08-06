#!/usr/bin/env tsx

import { notificationService } from '../lib/notifications/notificationService';

async function main() {
  console.log('🚀 Starting notification service...');
  
  try {
    await notificationService.runAllNotificationChecks();
    console.log('✅ Notification service completed successfully');
  } catch (error) {
    console.error('❌ Error running notification service:', error);
    process.exit(1);
  }
}

main(); 