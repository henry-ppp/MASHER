export class SessionTracker {
  private token: string | null = null;
  private beaconUrl: string = "/api/auth/logout/beacon";
  private eventListeners: Array<{ event: string; handler: EventListener }> = [];

  /**
   * Initialize session tracking with JWT token
   * @param token JWT token to track
   */
  init(token: string): void {
    this.token = token;
    this.setupEventListeners();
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

    console.log('Tab close detected, sending beacon request');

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
   * Handle visibility change (tab switching)
   */
  private handleVisibilityChange(): void {
    if (document.visibilityState === 'hidden') {
      console.log('Page hidden (tab switch or minimize)');
      // Could implement additional tracking here if needed
    } else if (document.visibilityState === 'visible') {
      console.log('Page visible (tab focus)');
      // Could implement activity tracking here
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