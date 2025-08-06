'use client';

import { useEffect } from 'react';

export function NotificationSchedulerInitializer() {
    useEffect(() => {
        // Start the notification scheduler when the app loads
        const startScheduler = async () => {
            try {
                console.log('🚀 Starting notification scheduler...');

                // Call the scheduler API to start all schedulers
                const response = await fetch('/api/notifications/scheduler', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        action: 'start'
                    }),
                });

                if (response.ok) {
                    const result = await response.json();
                    console.log('✅ Notification scheduler started:', result);
                } else {
                    console.warn('⚠️ Could not start notification scheduler (may need admin privileges)');
                }
            } catch (error) {
                console.warn('⚠️ Could not start notification scheduler:', error);
            }
        };

        startScheduler();
    }, []);

    // This component doesn't render anything
    return null;
} 