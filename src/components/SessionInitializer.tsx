'use client';

import { useEffect } from 'react';

export default function SessionInitializer() {
  useEffect(() => {
    // Check if user is already logged in and initialize session tracking
    const initializeSession = async () => {
      const token = localStorage.getItem('token');
      const user = localStorage.getItem('user');

      if (token && user) {
        try {
          const { initSessionTracker } = await import('@/lib/session-tracker');
          initSessionTracker(token);
          console.log('Session tracking initialized for existing user');
        } catch (error) {
          console.warn('Failed to initialize session tracking for existing user:', error);
        }
      }
    };

    initializeSession();
  }, []);

  // This component doesn't render anything
  return null;
} 