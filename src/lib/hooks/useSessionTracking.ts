import { useEffect, useRef } from 'react';
import { 
  initSessionTracker, 
  destroySessionTracker, 
  updateSessionTrackerToken,
  getSessionTracker 
} from '@/lib/session-tracker';

/**
 * Hook for managing session tracking in React components
 * @param token JWT token to track
 * @param enabled Whether session tracking should be enabled
 */
export function useSessionTracking(token: string | null, enabled: boolean = true) {
  const trackerRef = useRef<ReturnType<typeof getSessionTracker> | null>(null);

  useEffect(() => {
    if (!enabled || !token) {
      return;
    }

    // Initialize session tracker
    initSessionTracker(token);
    trackerRef.current = getSessionTracker();

    console.log('Session tracking initialized');

    // Cleanup function
    return () => {
      if (trackerRef.current) {
        destroySessionTracker();
        trackerRef.current = null;
        console.log('Session tracking destroyed');
      }
    };
  }, [token, enabled]);

  // Update token when it changes
  useEffect(() => {
    if (enabled && token && trackerRef.current) {
      updateSessionTrackerToken(token);
    }
  }, [token, enabled]);

  // Return tracker instance for manual control
  return {
    tracker: trackerRef.current,
    getStatus: () => trackerRef.current?.getStatus(),
    triggerTabClose: () => trackerRef.current?.triggerTabClose()
  };
}

/**
 * Hook for automatic session tracking based on authentication state
 * @param isAuthenticated Whether user is authenticated
 * @param token JWT token
 */
export function useAuthSessionTracking(isAuthenticated: boolean, token: string | null) {
  return useSessionTracking(token, isAuthenticated);
} 