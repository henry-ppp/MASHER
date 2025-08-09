import { notificationService } from '../lib/notifications/notificationService';

async function testTermReminders() {
  console.log('🧪 Testing term deadline notifications...');
  
  try {
    // Trigger term deadline notifications
    await notificationService.createTermDeadlineNotifications();
    
    console.log('✅ Term deadline notifications test completed successfully');
  } catch (error) {
    console.error('❌ Error testing term deadline notifications:', error);
  }
}

// Run the test
testTermReminders().then(() => {
  console.log('🏁 Test script finished');
  process.exit(0);
}).catch((error) => {
  console.error('💥 Test script failed:', error);
  process.exit(1);
}); 