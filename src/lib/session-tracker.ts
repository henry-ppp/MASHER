export class SessionTracker {
  private token: string | null = null;
  private beaconUrl: string = "/api/auth/logout/beacon";
  private eventListeners: Array<{ event: string; handler: EventListener }> = [];
  private lastVisibleTime: number = Date.now();

  /**
   * Initialize session tracking with JWT token
   * @param token JWT token to track
   */
  init(token: string): void {
    this.token = token;
    this.setupEventListeners();
    
    // Set a flag to indicate this page load is not a refresh
    sessionStorage.setItem('session_tracker_initialized', 'true');
    
    console.log('Session tracker initialized');
  }

  /**
   * Set up event listeners for various session events
   */
  private setupEventListeners(): void {
    // Tab close and page unload
    const beforeUnloadHandler = (event: Event) => this.handleTabClose(event);
    const unloadHandler = (event: Event) => this.handleTabClose(event);
    
    // Visibility change (tab switching)
    const visibilityChangeHandler = () => this.handleVisibilityChange();
    
    // Online/offline status
    const onlineHandler = () => this.handleOnline();
    const offlineHandler = () => this.handleOffline();

    // Add event listeners
    window.addEventListener('beforeunload', beforeUnloadHandler);
    window.addEventListener('unload', unloadHandler);
    document.addEventListener('visibilitychange', visibilityChangeHandler);
    window.addEventListener('online', onlineHandler);
    window.addEventListener('offline', offlineHandler);

    // Store references for cleanup
    this.eventListeners = [
      { event: 'beforeunload', handler: beforeUnloadHandler },
      { event: 'unload', handler: unloadHandler },
      { event: 'visibilitychange', handler: visibilityChangeHandler },
      { event: 'online', handler: onlineHandler },
      { event: 'offline', handler: offlineHandler }
    ];
  }

  /**
   * Handle tab close and page unload
   * @param event The unload event
   */
  private handleTabClose(event: Event): void {
    if (!this.token) {
      console.warn('No token available for tab close tracking');
      return;
    }

    // Check if this is a page refresh or actual tab close
    const isPageRefresh = this.isPageRefresh();
    
    if (isPageRefresh) {
      console.log('Page refresh detected, not logging tab close');
      console.log('Refresh detection details:', {
        sessionStorageFlag: sessionStorage.getItem('session_tracker_initialized'),
        navigationType: (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming)?.type,
        referrer: document.referrer,
        currentDomain: window.location.origin,
        timeSinceLastVisible: Date.now() - (this.lastVisibleTime || 0)
      });
      return;
    }

    console.log('Actual tab close detected, sending beacon request');

    // Try to use sendBeacon first (most reliable for tab close)
    if (navigator.sendBeacon) {
      const data = JSON.stringify({ token: this.token });
      const success = navigator.sendBeacon(this.beaconUrl, data);
      
      if (success) {
        console.log('Tab close beacon sent successfully');
      } else {
        console.warn('Failed to send beacon, falling back to fetch');
        this.sendFallbackRequest(data);
      }
    } else {
      // Fallback for browsers without sendBeacon support
      const data = JSON.stringify({ token: this.token });
      this.sendFallbackRequest(data);
    }
  }

  /**
   * Detect if the current event is a page refresh
   * @returns True if this is a page refresh, false if it's a tab close
   */
  private isPageRefresh(): boolean {
    // Method 1: Check if the session tracker was already initialized (indicates refresh)
    const wasInitialized = sessionStorage.getItem('session_tracker_initialized');
    if (wasInitialized === 'true') {
      return true;
    }

    // Method 2: Check if the page is being reloaded (modern approach)
    if (performance.getEntriesByType('navigation').length > 0) {
      const navigationEntry = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      if (navigationEntry.type === 'reload') {
        return true;
      }
    }

    // Method 3: Check if the user is navigating within the same domain
    const referrer = document.referrer;
    const currentDomain = window.location.origin;
    if (referrer && referrer.startsWith(currentDomain)) {
      return true;
    }

    // Method 4: Check if the page was visible very recently (likely a refresh)
    const now = Date.now();
    const lastVisibleTime = this.lastVisibleTime || 0;
    const timeSinceLastVisible = now - lastVisibleTime;
    
    // If the page was visible within the last 2 seconds, it's likely a refresh
    if (timeSinceLastVisible < 2000) {
      return true;
    }

    // If none of the above conditions are met, assume it's a tab close
    return false;
  }

  /**
   * Handle visibility change (tab switching)
   */
  private handleVisibilityChange(): void {
    if (document.visibilityState === 'hidden') {
      console.log('Page hidden (tab switch or minimize)');
      // Could implement additional tracking here if needed
    } else if (document.visibilityState === 'visible') {
      console.log('Page visible (tab focus)');
      // Update the last visible time when page becomes visible
      this.lastVisibleTime = Date.now();
    }
  }

  /**
   * Handle online status
   */
  private handleOnline(): void {
    console.log('Connection restored');
    // Could implement reconnection logic here
  }

  /**
   * Handle offline status
   */
  private handleOffline(): void {
    console.log('Connection lost');
    // Could implement offline handling here
  }

  /**
   * Fallback for browsers without sendBeacon support
   * @param data Data to send
   */
  private sendFallbackRequest(data: string): void {
    // Use fetch with keepalive for better reliability during page unload
    fetch(this.beaconUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${this.token}`
      },
      body: data,
      keepalive: true // Keep the request alive even after page unload
    }).catch(error => {
      console.error('Failed to send fallback request:', error);
    });
  }

  /**
   * Clean up event listeners
   */
  destroy(): void {
    this.eventListeners.forEach(({ event, handler }) => {
      if (event === 'beforeunload' || event === 'unload') {
        window.removeEventListener(event, handler);
      } else if (event === 'visibilitychange') {
        document.removeEventListener(event, handler);
      } else {
        window.removeEventListener(event, handler);
      }
    });

    this.eventListeners = [];
    this.token = null;
    
    // Clear session storage flag
    sessionStorage.removeItem('session_tracker_initialized');
    
    console.log('Session tracker destroyed');
  }

  /**
   * Update token when refreshed
   * @param token New JWT token
   */
  updateToken(token: string): void {
    this.token = token;
    console.log('Session tracker token updated');
  }

  /**
   * Manually trigger a tab close event (for testing or manual logout)
   */
  triggerTabClose(): void {
    this.handleTabClose(new Event('manual'));
  }

  /**
   * Get current session tracker status
   */
  getStatus(): {
    hasToken: boolean;
    eventListenersCount: number;
    beaconUrl: string;
  } {
    return {
      hasToken: !!this.token,
      eventListenersCount: this.eventListeners.length,
      beaconUrl: this.beaconUrl
    };
  }
}

// Global session tracker instance
let globalSessionTracker: SessionTracker | null = null;

/**
 * Get or create the global session tracker instance
 */
export function getSessionTracker(): SessionTracker {
  if (!globalSessionTracker) {
    globalSessionTracker = new SessionTracker();
  }
  return globalSessionTracker;
}

/**
 * Initialize the global session tracker
 * @param token JWT token to track
 */
export function initSessionTracker(token: string): void {
  const tracker = getSessionTracker();
  tracker.init(token);
}

/**
 * Destroy the global session tracker
 */
export function destroySessionTracker(): void {
  if (globalSessionTracker) {
    globalSessionTracker.destroy();
    globalSessionTracker = null;
  }
}

/**
 * Update the global session tracker token
 * @param token New JWT token
 */
export function updateSessionTrackerToken(token: string): void {
  const tracker = getSessionTracker();
  tracker.updateToken(token);
} 